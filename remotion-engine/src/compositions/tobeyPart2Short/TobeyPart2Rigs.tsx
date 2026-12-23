import React, { useId } from "react";
import {
  NOIR_INK_CONTOUR,
  computeDepthPlaneOffset,
} from "../../explainer25d/puppets/noirMotionV2";
import { GoblinGliderSquad } from "../spiderman1127Short/SpiderMan1127Sets";

function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, "");
}

function clamp01(v: number): number {
  if (v < 0) return 0;
  if (v > 1) return 1;
  return v;
}

function easeOutCubic(t: number): number {
  const u = 1 - clamp01(t);
  return 1 - u * u * u;
}

/* ============================================================================
 * 1. MECHANICAL WRIST RIG — Earth-1127 Armored Gauntlet + Bolted Web-Shooter
 *    - Centered at (0, 0) = inner wrist titanium canister & brass nozzle
 *    - Palm-up 3/4 view in unmistakable THWIP pose (index+pinky extended,
 *      middle+ring curled onto palm trigger, thumb folded cleanly)
 *    - Optional animated red comic target circle + rotating crosshair
 * ============================================================================ */

export interface MechanicalWristRigProps {
  frame: number;
  x?: number;
  y?: number;
  scale?: number;
  rotationDeg?: number;
  recoilDeg?: number;
  ejectProgress?: number;
  showTarget?: boolean;
  targetPulse?: number;
}

export const MechanicalWristRig: React.FC<MechanicalWristRigProps> = ({
  frame,
  x = 0,
  y = 0,
  scale = 1,
  rotationDeg = 0,
  recoilDeg = 0,
  ejectProgress = 0.88,
  showTarget = false,
  targetPulse = 1,
}) => {
  const uid = sanitizeId(useId());
  const ep = clamp01(ejectProgress);
  const pulse = 0.72 + 0.28 * Math.sin(frame * 0.16);
  const targetBreath = 1 + 0.045 * Math.sin(frame * 0.14) * targetPulse;
  const rotTick = frame * 1.15;
  const strandLen = 140 + ep * 420;
  const strandWave = Math.sin(frame * 0.34) * 3.5;

  const boltPositions: readonly [number, number][] = [
    [-46, -54],
    [-16, -58],
    [14, -52],
    [-44, 42],
    [-14, 46],
    [16, 40],
  ];

  const emberSparks: readonly [number, number, number][] = [
    [98, -28, 3.4],
    [152, -4, 2.8],
    [214, -36, 4.1],
    [276, 6, 3.0],
    [340, -24, 3.5],
  ];

  return (
    <g
      transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rotationDeg.toFixed(2)}) scale(${scale.toFixed(3)})`}
    >
      <defs>
        <linearGradient id={`mw-red-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#DC2626" />
          <stop offset="30%" stopColor="#991B1B" />
          <stop offset="68%" stopColor="#5A0B12" />
          <stop offset="100%" stopColor="#1D050A" />
        </linearGradient>
        <linearGradient id={`mw-blue-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#3B5677" />
          <stop offset="38%" stopColor="#1E304A" />
          <stop offset="76%" stopColor="#0E1726" />
          <stop offset="100%" stopColor="#060A12" />
        </linearGradient>
        <linearGradient id={`mw-steel-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#E2E8F0" />
          <stop offset="28%" stopColor="#94A3B8" />
          <stop offset="64%" stopColor="#334155" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>
        <linearGradient id={`mw-brass-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="40%" stopColor="#D97706" />
          <stop offset="100%" stopColor="#451A03" />
        </linearGradient>
        <radialGradient id={`mw-cyan-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#E0F7FF" stopOpacity={0.95 * pulse} />
          <stop offset="42%" stopColor="#38E8FF" stopOpacity={0.55 * pulse} />
          <stop offset="100%" stopColor="#0EA5E9" stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`mw-silk-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="35%" stopColor="#BAE6FD" />
          <stop offset="78%" stopColor="#38E8FF" stopOpacity={0.85} />
          <stop offset="100%" stopColor="#E0F2FE" stopOpacity={0.18} />
        </linearGradient>
      </defs>

      <g transform={`translate(-340 14) rotate(${recoilDeg.toFixed(2)}) translate(340 -14)`}>
        {/* Pressurized forearm armored sleeve entering dramatically from left */}
        <path
          d="M -620 -116 Q -340 -98 -90 -74 L -78 72 Q -330 108 -620 148 Z"
          fill={`url(#mw-blue-${uid})`}
          stroke={NOIR_INK_CONTOUR}
          strokeWidth={7}
          strokeLinejoin="round"
        />
        {/* Armored crimson outer plating sweeping along forearm upper edge */}
        <path
          d="M -620 -116 Q -340 -98 -90 -74 L -84 -16 Q -318 -34 -620 -42 Z"
          fill={`url(#mw-red-${uid})`}
          stroke={NOIR_INK_CONTOUR}
          strokeWidth={5.5}
          strokeLinejoin="round"
        />
        {/* Core chiaroscuro forearm underside shadow */}
        <path
          d="M -620 72 Q -335 46 -80 34 L -78 72 Q -330 108 -620 148 Z"
          fill="#05080F"
          opacity={0.68}
        />
        {/* Segmented gauntlets & hex panel seams on sleeve */}
        <g stroke={NOIR_INK_CONTOUR} strokeWidth={4} fill="none" opacity={0.78}>
          <path d="M -468 -106 L -454 122" />
          <path d="M -322 -94 L -310 102" />
          <path d="M -192 -82 L -184 86" />
          <path d="M -458 -36 L -188 -20 M -456 26 L -186 30" stroke="#94A3B8" strokeWidth={2.5} opacity={0.55} />
        </g>
        {/* Crisp top directional cyan rim sweep */}
        <path
          d="M -590 -106 Q -340 -88 -98 -68"
          fill="none"
          stroke="#7DD3FC"
          strokeWidth={5.5}
          strokeLinecap="round"
          opacity={0.78}
        />
        {/* Silver interlocking wrist cuff collar with dark underside bevel + cyan rivet gleams */}
        <path
          d="M -108 -80 L -64 -76 L -58 70 L -102 78 Z"
          fill={`url(#mw-steel-${uid})`}
          stroke={NOIR_INK_CONTOUR}
          strokeWidth={5.5}
          strokeLinejoin="round"
        />
        <path d="M -103 24 L -60 22 L -58 70 L -102 78 Z" fill="#070B12" opacity={0.62} />
        <line x1={-84} y1={-76} x2={-78} y2={72} stroke={NOIR_INK_CONTOUR} strokeWidth={4} opacity={0.75} />
        <line x1={-105} y1={-76} x2={-66} y2={-72} stroke="#E0F7FF" strokeWidth={2.6} opacity={0.72} />
        {[-52, -6, 38].map((ry) => (
          <g key={ry} transform={`translate(-94 ${ry})`}>
            <circle r={4.4} fill="#0F172A" stroke="#38E8FF" strokeWidth={1.6} opacity={0.92} />
            <circle cx={-1.2} cy={-1.2} r={1.6} fill="#E0F7FF" opacity={0.9} />
          </g>
        ))}

        {/* === GLOVED THWIP HAND (PALM-UP 3/4 VIEW, SCULPTED ANATOMY) === */}
        {/* Extended index finger with soft knuckle tapers & rounded pad */}
        <g>
          <path
            d="M 150 -64 Q 198 -82 240 -94 Q 286 -108 328 -118 Q 368 -130 388 -124 Q 402 -118 396 -100 Q 388 -86 364 -78 Q 326 -68 298 -62 Q 260 -52 228 -44 Q 190 -32 152 -24 Z"
            fill={`url(#mw-red-${uid})`}
            stroke={NOIR_INK_CONTOUR}
            strokeWidth={6}
            strokeLinejoin="round"
          />
          <path d="M 238 -90 Q 228 -68 232 -47 M 316 -112 Q 306 -88 308 -66" fill="none" stroke={NOIR_INK_CONTOUR} strokeWidth={3.4} opacity={0.72} />
          <path d="M 230 -88 Q 224 -70 227 -52 M 309 -108 Q 302 -90 303 -70" fill="none" stroke="#FCA5A5" strokeWidth={1.6} opacity={0.42} />
          <path d="M 164 -58 Q 268 -90 370 -119" fill="none" stroke="#FCA5A5" strokeWidth={3.2} strokeLinecap="round" opacity={0.62} />
          <path d="M 160 -28 Q 264 -54 366 -84" fill="none" stroke="#090306" strokeWidth={6} opacity={0.58} />
        </g>

        {/* Extended pinky finger with graceful taper & knuckle swells */}
        <g>
          <path
            d="M 148 34 Q 194 46 234 56 Q 274 68 312 80 Q 344 90 362 98 Q 374 108 364 123 Q 350 132 328 122 Q 294 108 268 100 Q 236 90 208 82 Q 174 72 136 62 Z"
            fill={`url(#mw-red-${uid})`}
            stroke={NOIR_INK_CONTOUR}
            strokeWidth={6}
            strokeLinejoin="round"
          />
          <path d="M 232 58 Q 218 72 218 85 M 304 79 Q 290 94 288 107" fill="none" stroke={NOIR_INK_CONTOUR} strokeWidth={3.2} opacity={0.72} />
          <path d="M 146 58 Q 246 88 338 119" fill="none" stroke="#080306" strokeWidth={6.5} opacity={0.62} />
        </g>

        {/* Armored sculpted palm base with rounded heel pad */}
        <path
          d="M 18 -64 Q 72 -76 122 -74 Q 158 -72 178 -62 Q 200 -24 194 24 Q 186 64 148 80 Q 94 102 36 86 Q 2 74 -16 42 Q -28 0 -14 -40 Q -2 -58 18 -64 Z"
          fill={`url(#mw-red-${uid})`}
          stroke={NOIR_INK_CONTOUR}
          strokeWidth={6.5}
          strokeLinejoin="round"
        />
        {/* Fuller padded heel highlight + sculpted hollow crease */}
        <path d="M 14 58 Q 62 92 126 78 Q 92 72 52 50 Z" fill="#E11D48" opacity={0.34} />
        <path
          d="M 60 -36 Q 124 -32 156 6 Q 140 52 74 58 Q 40 36 44 -6 Z"
          fill="#260409"
          opacity={0.72}
        />
        {/* Raised metallic palm web-seam lines */}
        <g stroke="#CBD5E1" strokeWidth={2.2} fill="none" opacity={0.48}>
          <path d="M 48 -58 L 154 -36 M 34 -18 L 166 8 M 36 32 L 156 54" />
          <path d="M 96 -66 Q 82 2 98 78 M 138 -62 Q 126 6 138 72" />
        </g>
        {/* Palm metallic trigger pad under curled middle + ring fingertips */}
        <ellipse
          cx={112}
          cy={-4}
          rx={26}
          ry={32}
          fill={`url(#mw-steel-${uid})`}
          stroke={NOIR_INK_CONTOUR}
          strokeWidth={4}
        />
        <ellipse cx={112} cy={-4} rx={12} ry={16} fill="#38E8FF" opacity={0.48 + 0.32 * pulse} />

        {/* Curled middle finger resting firmly on palm trigger */}
        <g>
          <path
            d="M 188 -34 C 228 -34 240 -2 204 8 L 128 8 C 98 4 98 -32 126 -36 Z"
            fill={`url(#mw-red-${uid})`}
            stroke={NOIR_INK_CONTOUR}
            strokeWidth={5.8}
            strokeLinejoin="round"
          />
          <path d="M 176 -32 Q 170 -10 176 6 M 138 -32 Q 132 -12 136 4" stroke={NOIR_INK_CONTOUR} strokeWidth={3.5} opacity={0.78} />
          <path d="M 196 -28 Q 160 -28 128 -26" fill="none" stroke="#FCA5A5" strokeWidth={3} strokeLinecap="round" opacity={0.62} />
        </g>

        {/* Curled ring finger tucked tightly right beside middle finger */}
        <g>
          <path
            d="M 182 8 C 220 8 230 38 196 46 L 124 44 C 96 40 98 8 124 6 Z"
            fill={`url(#mw-red-${uid})`}
            stroke={NOIR_INK_CONTOUR}
            strokeWidth={5.8}
            strokeLinejoin="round"
          />
          <path d="M 172 10 Q 168 28 172 44 M 134 10 Q 130 26 134 42" stroke={NOIR_INK_CONTOUR} strokeWidth={3.4} opacity={0.78} />
        </g>

        {/* Folded armored thumb cradling lower edge of palm */}
        <path
          d="M 18 46 Q 48 112 104 114 Q 130 112 130 88 Q 124 68 96 66 Q 74 62 56 38 Z"
          fill={`url(#mw-red-${uid})`}
          stroke={NOIR_INK_CONTOUR}
          strokeWidth={6}
          strokeLinejoin="round"
        />
        <path d="M 52 94 Q 90 108 120 98" fill="none" stroke="#080306" strokeWidth={6} opacity={0.58} />
        <path d="M 68 58 Q 62 84 68 102" stroke={NOIR_INK_CONTOUR} strokeWidth={3.2} opacity={0.72} />

        {/* === BOLTED TITANIUM WEB-SHOOTER CANISTER ASSEMBLY === */}
        {/* Mechanical palm actuator linkage rod */}
        <path
          d="M 32 -26 L 98 -18 L 106 -6 L 34 -12 Z"
          fill={`url(#mw-steel-${uid})`}
          stroke={NOIR_INK_CONTOUR}
          strokeWidth={3.5}
        />
        {/* Heavy dark clamp straps wrapping inner wrist */}
        <rect
          x={-64}
          y={-66}
          width={98}
          height={124}
          rx={18}
          fill={`url(#mw-steel-${uid})`}
          stroke={NOIR_INK_CONTOUR}
          strokeWidth={6}
        />
        <rect x={-52} y={-50} width={74} height={92} rx={10} fill="#161E2B" stroke={NOIR_INK_CONTOUR} strokeWidth={4} />

        {/* Sculpted twin titanium pressure cartridges */}
        <rect
          x={-54}
          y={-36}
          width={78}
          height={28}
          rx={9}
          fill={`url(#mw-steel-${uid})`}
          stroke={NOIR_INK_CONTOUR}
          strokeWidth={4.2}
        />
        <rect
          x={-54}
          y={0}
          width={78}
          height={28}
          rx={9}
          fill={`url(#mw-steel-${uid})`}
          stroke={NOIR_INK_CONTOUR}
          strokeWidth={4.2}
        />
        {/* Glowing cyan telemetry seam strip between cartridges */}
        <rect x={-46} y={-8} width={60} height={8} rx={3} fill="#062133" />
        <rect x={-42} y={-6} width={52} height={4} rx={2} fill="#38E8FF" opacity={0.72 + 0.28 * pulse} />
        <circle cx={-16} cy={-4} r={34} fill={`url(#mw-cyan-${uid})`} opacity={0.62} />

        {/* Crisp metallic cartridge bevel highlights */}
        <line x1={-46} y1={-28} x2={16} y2={-28} stroke="#F8FAFC" strokeWidth={2.5} strokeLinecap="round" opacity={0.72} />
        <line x1={-46} y1={8} x2={16} y2={8} stroke="#CBD5E1" strokeWidth={2.2} strokeLinecap="round" opacity={0.58} />

        {/* Six hex bolts clamping housing tightly into forearm */}
        {boltPositions.map(([bx, by], idx) => (
          <g key={idx} transform={`translate(${bx} ${by})`}>
            <polygon
              points="0,-7.5 6.5,-3.75 6.5,3.75 0,7.5 -6.5,3.75 -6.5,-3.75"
              fill="#64748B"
              stroke={NOIR_INK_CONTOUR}
              strokeWidth={2.6}
            />
            <circle cx={-1.5} cy={-1.5} r={2} fill="#F1F5F9" opacity={0.85} />
          </g>
        ))}

        {/* Ribbed black pressure collar + turned brass ejection nozzle */}
        <rect
          x={24}
          y={-28}
          width={22}
          height={44}
          rx={5}
          fill="#1E293B"
          stroke={NOIR_INK_CONTOUR}
          strokeWidth={4.2}
        />
        <line x1={31} y1={-26} x2={31} y2={14} stroke="#64748B" strokeWidth={2.4} />
        <line x1={38} y1={-26} x2={38} y2={14} stroke="#64748B" strokeWidth={2.4} />
        <polygon
          points="46,-20 72,-15 72,3 46,8"
          fill={`url(#mw-brass-${uid})`}
          stroke={NOIR_INK_CONTOUR}
          strokeWidth={4}
          strokeLinejoin="round"
        />
        <ellipse cx={72} cy={-6} rx={5.5} ry={9.5} fill="#080B10" stroke="#FDE047" strokeWidth={1.8} />

        {/* Pressurized white/cyan silk strand ejecting smoothly */}
        {ep > 0.04 && (
          <g>
            {/* Supersonic nozzle halo burst */}
            <circle cx={78} cy={-6} r={34 * (0.65 + 0.35 * ep)} fill={`url(#mw-cyan-${uid})`} />
            <ellipse
              cx={96}
              cy={-6}
              rx={10}
              ry={26 * ep}
              fill="none"
              stroke="#E0F2FE"
              strokeWidth={3}
              opacity={0.72 * ep}
            />
            {/* Main pressurized web stream */}
            <path
              d={`M 74 -6 Q ${(74 + strandLen * 0.4).toFixed(0)} ${(-8 + strandWave).toFixed(1)} ${(74 + strandLen).toFixed(0)} ${(-28 - strandWave * 0.8).toFixed(1)}`}
              fill="none"
              stroke="#38E8FF"
              strokeWidth={13}
              strokeLinecap="round"
              opacity={0.34 * ep}
            />
            <path
              d={`M 74 -6 Q ${(74 + strandLen * 0.4).toFixed(0)} ${(-8 + strandWave).toFixed(1)} ${(74 + strandLen).toFixed(0)} ${(-28 - strandWave * 0.8).toFixed(1)}`}
              fill="none"
              stroke={`url(#mw-silk-${uid})`}
              strokeWidth={6.5}
              strokeLinecap="round"
              opacity={0.95 * ep}
            />
            {/* Braided cyan helix accent filament */}
            <path
              d={`M 82 -10 Q ${(160).toFixed(0)} ${(-18 + strandWave).toFixed(1)} ${(260).toFixed(0)} ${(-4 - strandWave).toFixed(1)} T ${(74 + strandLen * 0.92).toFixed(0)} ${(-26 - strandWave).toFixed(1)}`}
              fill="none"
              stroke="#FFFFFF"
              strokeWidth={2}
              strokeLinecap="round"
              opacity={0.82 * ep}
            />
            {/* Kinetic mist droplets */}
            {emberSparks.map(([sx, sy, sr], idx) => {
              const drift = Math.sin(frame * 0.22 + idx * 1.4) * 5;
              return (
                <circle
                  key={idx}
                  cx={sx * (0.45 + 0.55 * ep)}
                  cy={sy + drift}
                  r={sr * ep}
                  fill="#E0F7FF"
                  opacity={0.62 * ep}
                />
              );
            })}
          </g>
        )}
      </g>

      {/* === OPTIONAL RED COMIC TARGET CIRCLE + ROTATING CROSSHAIR === */}
      {showTarget && (
        <g transform={`translate(-8 -6) scale(${targetBreath.toFixed(4)})`}>
          {/* Heavy white/dark ink-backed crimson outer reticle ring */}
          <circle
            r={110}
            fill="none"
            stroke="#07080D"
            strokeWidth={18}
            opacity={0.72}
          />
          <circle
            r={110}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={12}
            opacity={0.9}
          />
          <circle
            r={110}
            fill="none"
            stroke="#FF2244"
            strokeWidth={6.5}
          />
          {/* Smooth rotating inner tactical dashed ring + crosshair pips */}
          <g transform={`rotate(${rotTick.toFixed(2)})`}>
            <circle
              r={86}
              fill="none"
              stroke="#FF4466"
              strokeWidth={3.2}
              strokeDasharray="24 20"
              opacity={0.9}
            />
            {[0, 90, 180, 270].map((deg) => (
              <g key={deg} transform={`rotate(${deg})`}>
                <line x1={74} y1={0} x2={132} y2={0} stroke="#07080D" strokeWidth={10} strokeLinecap="round" />
                <line x1={74} y1={0} x2={132} y2={0} stroke="#FF2244" strokeWidth={4.5} strokeLinecap="round" />
              </g>
            ))}
          </g>
        </g>
      )}
    </g>
  );
};

/* ============================================================================
 * 2. ORGANIC WRIST RIG — Classic Earth-96283 Cloth Sleeve + Biological Aperture
 *    - ZERO metal canisters, ZERO titanium bolts
 *    - Raised silver/black web-lines over deep red & royal-blue woven cloth
 *    - snapFailed mode snaps/dissolves strained silk into dark ash embers
 * ============================================================================ */

export interface OrganicWristRigProps {
  frame: number;
  x?: number;
  y?: number;
  scale?: number;
  rotationDeg?: number;
  ejectProgress?: number;
  snapFailed?: boolean;
}

export const OrganicWristRig: React.FC<OrganicWristRigProps> = ({
  frame,
  x = 0,
  y = 0,
  scale = 1,
  rotationDeg = 0,
  ejectProgress = 0.88,
  snapFailed = false,
}) => {
  const uid = sanitizeId(useId());
  const ep = clamp01(ejectProgress);
  const pulse = 0.72 + 0.28 * Math.sin(frame * 0.14);
  const failShakeY = snapFailed ? Math.sin(frame * 0.92) * 3.2 : 0;
  const failShakeX = snapFailed ? Math.cos(frame * 0.74) * 2.0 : 0;
  const silkLen = 140 + ep * 430;
  const wave = Math.sin(frame * 0.28) * 4;

  const snapEmbers: readonly [number, number, number, string][] = [
    [164, -18, 4.5, "#1E1414"],
    [182, -2, 3.8, "#F59E0B"],
    [206, -32, 4.2, "#0B0709"],
    [224, 14, 3.4, "#EF4444"],
    [248, -14, 3.2, "#1F1617"],
    [274, -26, 2.8, "#FDE68A"],
    [296, 8, 4.0, "#110B0C"],
  ];

  return (
    <g
      transform={`translate(${(x + failShakeX).toFixed(1)} ${(y + failShakeY).toFixed(1)}) rotate(${rotationDeg.toFixed(2)}) scale(${scale.toFixed(3)})`}
    >
      <defs>
        <linearGradient id={`ow-red-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#E11D48" />
          <stop offset="32%" stopColor="#B91C1C" />
          <stop offset="68%" stopColor="#7F1D1D" />
          <stop offset="100%" stopColor="#2A070B" />
        </linearGradient>
        <linearGradient id={`ow-blue-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#2563EB" />
          <stop offset="38%" stopColor="#1D4ED8" />
          <stop offset="76%" stopColor="#1E3A8A" />
          <stop offset="100%" stopColor="#091536" />
        </linearGradient>
        <radialGradient id={`ow-glow-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFBEB" stopOpacity={0.9 * pulse} />
          <stop offset="48%" stopColor="#FDE68A" stopOpacity={0.42 * pulse} />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`ow-silk-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FFFDF5" />
          <stop offset="42%" stopColor="#FEF3C7" />
          <stop offset="80%" stopColor="#E2E8F0" stopOpacity={0.9} />
          <stop offset="100%" stopColor="#CBD5E1" stopOpacity={0.22} />
        </linearGradient>
        <clipPath id={`ow-sleeve-clip-${uid}`}>
          <path d="M -620 -116 Q -340 -98 -82 -70 Q -34 -64 12 -58 L 12 64 Q -36 70 -82 76 Q -330 112 -620 150 Z" />
        </clipPath>
      </defs>

      {/* Soft woven royal-blue & crimson Raimi cloth forearm (zero hardware!) */}
      <path
        d="M -620 -116 Q -340 -98 -82 -70 Q -34 -64 12 -58 L 12 64 Q -36 70 -82 76 Q -330 112 -620 150 Z"
        fill={`url(#ow-blue-${uid})`}
        stroke={NOIR_INK_CONTOUR}
        strokeWidth={7}
        strokeLinejoin="round"
      />
      {/* Upper crimson cloth panel seamlessly stitched to forearm */}
      <path
        d="M -620 -116 Q -340 -98 12 -58 L 12 22 Q -286 0 -620 -14 Z"
        fill={`url(#ow-red-${uid})`}
        stroke={NOIR_INK_CONTOUR}
        strokeWidth={4.2}
      />
      {/* Deep cloth tension shadow creases */}
      <path
        d="M -620 76 Q -335 48 12 36 L 12 64 Q -36 70 -82 76 Q -330 112 -620 150 Z"
        fill="#050918"
        opacity={0.62}
      />
      {/* Classic raised silver/black Raimi web-lines wrapping forearm curve */}
      <g clipPath={`url(#ow-sleeve-clip-${uid})`}>
        {[-520, -440, -360, -280, -200, -120, -46].map((wx, idx) => (
          <g key={idx}>
            <path
              d={`M ${wx} -112 Q ${wx + 24} -36 ${wx - 4} 28`}
              fill="none"
              stroke="#090A0F"
              strokeWidth={6}
              opacity={0.65}
            />
            <path
              d={`M ${wx - 2} -112 Q ${wx + 22} -36 ${wx - 6} 28`}
              fill="none"
              stroke="#CBD5E1"
              strokeWidth={2.3}
              opacity={0.78}
            />
          </g>
        ))}
        {[-82, -52, -20].map((wy, idx) => (
          <g key={idx}>
            <path
              d={`M -620 ${wy - 22} Q -300 ${wy + 6} 18 ${wy + 20}`}
              fill="none"
              stroke="#090A0F"
              strokeWidth={5.2}
              opacity={0.65}
            />
            <path
              d={`M -620 ${wy - 24} Q -300 ${wy + 4} 18 ${wy + 18}`}
              fill="none"
              stroke="#E2E8F0"
              strokeWidth={2.1}
              opacity={0.72}
            />
          </g>
        ))}
      </g>
      {/* Top warm-amber rim sweep on cloth */}
      <path
        d="M -590 -106 Q -340 -88 8 -52"
        fill="none"
        stroke="#FDE68A"
        strokeWidth={4.8}
        strokeLinecap="round"
        opacity={0.55}
      />

      {/* === GLOVED CLOTH THWIP HAND (SCULPTED ANATOMY) === */}
      {/* Extended index finger with soft knuckle tapers & rounded pad */}
      <g>
        <path
          d="M 150 -64 Q 198 -82 240 -94 Q 286 -108 328 -118 Q 368 -130 388 -124 Q 402 -118 396 -100 Q 388 -86 364 -78 Q 326 -68 298 -62 Q 260 -52 228 -44 Q 190 -32 152 -24 Z"
          fill={`url(#ow-red-${uid})`}
          stroke={NOIR_INK_CONTOUR}
          strokeWidth={6}
          strokeLinejoin="round"
        />
        <path d="M 238 -90 Q 228 -68 232 -47 M 316 -112 Q 306 -88 308 -66" fill="none" stroke="#09090D" strokeWidth={3.2} opacity={0.64} />
        <path d="M 164 -58 Q 268 -90 370 -119" fill="none" stroke="#FDE68A" strokeWidth={2.8} strokeLinecap="round" opacity={0.52} />
      </g>

      {/* Extended pinky finger with graceful taper & knuckle swells */}
      <g>
        <path
          d="M 148 34 Q 194 46 234 56 Q 274 68 312 80 Q 344 90 362 98 Q 374 108 364 123 Q 350 132 328 122 Q 294 108 268 100 Q 236 90 208 82 Q 174 72 136 62 Z"
          fill={`url(#ow-red-${uid})`}
          stroke={NOIR_INK_CONTOUR}
          strokeWidth={6}
          strokeLinejoin="round"
        />
        <path d="M 232 58 Q 218 72 218 85 M 304 79 Q 290 94 288 107" fill="none" stroke="#09090D" strokeWidth={3.2} opacity={0.68} />
      </g>

      {/* Soft cloth palm with rounded heel pad & raised web seams */}
      <path
        d="M -2 -58 Q 62 -76 122 -74 Q 158 -72 178 -62 Q 200 -24 194 24 Q 186 64 148 80 Q 94 102 36 86 Q 2 74 -12 42 Q -22 0 -12 -38 Q -8 -52 -2 -58 Z"
        fill={`url(#ow-red-${uid})`}
        stroke={NOIR_INK_CONTOUR}
        strokeWidth={6.5}
        strokeLinejoin="round"
      />
      <path d="M 10 58 Q 60 92 124 78 Q 90 72 48 50 Z" fill="#FB7185" opacity={0.28} />
      <path
        d="M 56 -34 Q 124 -30 156 6 Q 140 52 74 58 Q 40 36 42 -6 Z"
        fill="#32050B"
        opacity={0.64}
      />
      <g stroke="#CBD5E1" strokeWidth={2.1} fill="none" opacity={0.58}>
        <path d="M 38 -56 L 154 -36 M 34 -18 L 166 8 M 36 32 L 156 54" />
        <path d="M 88 -64 Q 76 2 92 78 M 134 -60 Q 122 6 134 72" />
      </g>

      {/* Curled middle & ring cloth fingers (pressed organically into palm) */}
      <g>
        <path
          d="M 188 -34 C 228 -34 240 -2 204 8 L 128 8 C 98 4 98 -32 126 -36 Z"
          fill={`url(#ow-red-${uid})`}
          stroke={NOIR_INK_CONTOUR}
          strokeWidth={5.8}
          strokeLinejoin="round"
        />
        <path d="M 176 -32 Q 170 -10 176 6 M 138 -32 Q 132 -12 136 4" stroke="#09090D" strokeWidth={3.2} opacity={0.65} />
      </g>
      <g>
        <path
          d="M 182 8 C 220 8 230 38 196 46 L 124 44 C 96 40 98 8 124 6 Z"
          fill={`url(#ow-red-${uid})`}
          stroke={NOIR_INK_CONTOUR}
          strokeWidth={5.8}
          strokeLinejoin="round"
        />
        <path d="M 172 10 Q 168 28 172 44 M 134 10 Q 130 26 134 42" stroke="#09090D" strokeWidth={3.2} opacity={0.65} />
      </g>

      {/* Folded thumb */}
      <path
        d="M 12 46 Q 44 112 102 114 Q 128 112 128 88 Q 122 68 94 66 Q 72 62 52 38 Z"
        fill={`url(#ow-red-${uid})`}
        stroke={NOIR_INK_CONTOUR}
        strokeWidth={6}
        strokeLinejoin="round"
      />
      <path d="M 66 56 Q 60 84 66 102" stroke="#09090D" strokeWidth={3} opacity={0.62} />

      {/* === ORGANIC WRIST APERTURE SEAM (ZERO METAL!) === */}
      <g transform="translate(8 -10)">
        {/* Subtle organic skin-peach tendon crease */}
        <path
          d="M -22 -14 Q 2 -26 24 -10 Q 4 14 -22 8 Q -28 -2 -22 -14 Z"
          fill="#E5A287"
          stroke="#4A0A10"
          strokeWidth={3.5}
          opacity={0.92}
        />
        <path
          d="M -14 -4 Q 2 -12 16 -2 Q 2 6 -14 -4 Z"
          fill={snapFailed ? "#3A080C" : "#7F1D1D"}
          stroke="#260307"
          strokeWidth={2}
        />
        {/* Luminous warm aura while organic silk emerges */}
        <circle cx={4} cy={-2} r={snapFailed ? 16 : 30} fill={`url(#ow-glow-${uid})`} opacity={snapFailed ? 0.35 : 0.85} />
      </g>

      {/* === ORGANIC SILK STREAM OR SNAP-FAILED SPUTTER === */}
      {ep > 0.04 &&
        (snapFailed ? (
          <g>
            {/* Strained snapped organic tendril curling back weakly */}
            <path
              d={`M 16 -12 Q 74 ${(-22 + wave * 1.4).toFixed(1)} 128 -2 Q 152 4 158 -24`}
              fill="none"
              stroke="#E2E8F0"
              strokeWidth={4.5}
              strokeLinecap="round"
              opacity={0.78}
            />
            <path
              d={`M 16 -12 Q 74 ${(-22 + wave * 1.4).toFixed(1)} 128 -2`}
              fill="none"
              stroke="#F59E0B"
              strokeWidth={2.2}
              strokeLinecap="round"
              opacity={0.55}
            />
            {/* Frayed severed wispy ends */}
            <path d="M 158 -24 L 178 -40 M 156 -20 L 182 -14 M 128 -2 L 154 22" fill="none" stroke="#CBD5E1" strokeWidth={2.2} strokeLinecap="round" opacity={0.62} />
            {/* Dark ash embers & cooling sparks dispersing cleanly */}
            {snapEmbers.map(([ex, ey, er, ec], idx) => {
              const driftX = Math.sin(frame * 0.14 + idx * 1.7) * 10;
              const driftY = Math.cos(frame * 0.12 + idx * 1.3) * 12;
              return (
                <circle
                  key={idx}
                  cx={ex + driftX}
                  cy={ey + driftY}
                  r={er}
                  fill={ec}
                  opacity={0.82}
                />
              );
            })}
          </g>
        ) : (
          <g>
            {/* Pearlescent organic silk strand with warm amber-white tension sheen */}
            <path
              d={`M 16 -12 Q ${(16 + silkLen * 0.42).toFixed(0)} ${(-16 + wave).toFixed(1)} ${(16 + silkLen).toFixed(0)} ${(-32 - wave * 0.8).toFixed(1)}`}
              fill="none"
              stroke="#FDE68A"
              strokeWidth={14}
              strokeLinecap="round"
              opacity={0.28 * ep}
            />
            <path
              d={`M 16 -12 Q ${(16 + silkLen * 0.42).toFixed(0)} ${(-16 + wave).toFixed(1)} ${(16 + silkLen).toFixed(0)} ${(-32 - wave * 0.8).toFixed(1)}`}
              fill="none"
              stroke={`url(#ow-silk-${uid})`}
              strokeWidth={7.5}
              strokeLinecap="round"
              opacity={0.96 * ep}
            />
            {/* Secondary delicate organic fibrous twists */}
            <path
              d={`M 20 -10 Q ${(96).toFixed(0)} ${(-2 + wave * 1.2).toFixed(1)} ${(210).toFixed(0)} ${(-24 - wave).toFixed(1)} T ${(16 + silkLen * 0.88).toFixed(0)} ${(-30 - wave * 0.6).toFixed(1)}`}
              fill="none"
              stroke="#FFFFFF"
              strokeWidth={2.2}
              strokeLinecap="round"
              opacity={0.82 * ep}
            />
            {/* Beaded organic silk tension nodes */}
            {[88, 174, 272, 368].map((nx, idx) => (
              <ellipse
                key={idx}
                cx={nx}
                cy={-16 - idx * 4 + wave * 0.4}
                rx={5}
                ry={3.2}
                fill="#FFFBEB"
                opacity={0.78 * ep}
              />
            ))}
          </g>
        ))}
    </g>
  );
};

/* ============================================================================
 * 3. CURVED CRACKED SPIDER MASK — Organically Curved Domed Cranium Portrait
 *    - Smooth sweeping bezier dome (ZERO boxy flat top!)
 *    - Curved spherical radial web-seams + concave web rings
 *    - Razor-sharp chrome lenses with shattered spider-web crack fissures
 *    - Half-shadowed chiaroscuro + optional emerald visor split glint
 * ============================================================================ */

export interface CurvedCrackedSpiderMaskProps {
  frame: number;
  x?: number;
  y?: number;
  scale?: number;
  crackIntensity?: number;
  emeraldSplit?: number;
  gazeShift?: number;
  rotationDeg?: number;
}

export const CurvedCrackedSpiderMask: React.FC<CurvedCrackedSpiderMaskProps> = ({
  frame,
  x = 0,
  y = 0,
  scale = 1,
  crackIntensity = 0.78,
  emeraldSplit = 0,
  gazeShift = 0,
  rotationDeg = 0,
}) => {
  const uid = sanitizeId(useId());
  const crack = clamp01(crackIntensity);
  const em = clamp01(emeraldSplit);
  const breathY = Math.sin(frame * 0.065) * 3;
  const emPulse = 0.72 + 0.28 * Math.sin(frame * 0.14);
  const sheenX = gazeShift * 26 + Math.sin(frame * 0.07) * 18;

  const headPath =
    "M -196 -74 C -205 -325 205 -325 196 -74 C 190 76 134 202 0 246 C -134 202 -190 76 -196 -74 Z";

  return (
    <g
      transform={`translate(${x.toFixed(1)} ${(y + breathY).toFixed(1)}) rotate(${rotationDeg.toFixed(2)}) scale(${scale.toFixed(3)})`}
    >
      <defs>
        <radialGradient id={`cm-red-${uid}`} cx="34%" cy="28%" r="74%">
          <stop offset="0%" stopColor="#DC2626" />
          <stop offset="32%" stopColor="#991B1B" />
          <stop offset="68%" stopColor="#4A070D" />
          <stop offset="100%" stopColor="#140307" />
        </radialGradient>
        <linearGradient id={`cm-neck-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#7F1D1D" />
          <stop offset="36%" stopColor="#3F0A10" />
          <stop offset="68%" stopColor="#111927" />
          <stop offset="100%" stopColor="#070B12" />
        </linearGradient>
        <linearGradient id={`cm-lens-l-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F0F9FF" />
          <stop offset="44%" stopColor="#7DD3FC" />
          <stop offset="78%" stopColor="#1E3A8A" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>
        <linearGradient id={`cm-lens-r-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={em > 0.15 ? "#A7F3D0" : "#CBD5E1"} />
          <stop offset="48%" stopColor={em > 0.15 ? "#10B981" : "#475569"} />
          <stop offset="100%" stopColor="#071915" />
        </linearGradient>
        <radialGradient id={`cm-em-bloom-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#2EE59D" stopOpacity={0.78 * em * emPulse} />
          <stop offset="55%" stopColor="#10B981" stopOpacity={0.28 * em * emPulse} />
          <stop offset="100%" stopColor="#064E3B" stopOpacity={0} />
        </radialGradient>
        <clipPath id={`cm-head-clip-${uid}`}>
          <path d={headPath} />
        </clipPath>
        <clipPath id={`cm-lens-l-clip-${uid}`}>
          <polygon points="-28,6 -52,-82 -178,-126 -166,-18 -96,24" />
        </clipPath>
        <clipPath id={`cm-lens-r-clip-${uid}`}>
          <polygon points="28,6 52,-82 178,-126 166,-18 96,24" />
        </clipPath>
      </defs>

      {/* Broad muscular armored shoulders & sloping traps anchoring mask smoothly */}
      <path
        d="M -430 560 Q -368 296 -170 232 L 170 232 Q 368 296 430 560 Z"
        fill="#0F1826"
        stroke={NOIR_INK_CONTOUR}
        strokeWidth={9}
        strokeLinejoin="round"
      />
      <path
        d="M -362 560 Q -308 328 -150 264 L 0 322 L 150 264 Q 308 328 362 560 L 236 560 L 0 472 L -236 560 Z"
        fill="#5A0B12"
        stroke={NOIR_INK_CONTOUR}
        strokeWidth={6}
      />
      <path d="M 0 232 L 170 232 Q 368 296 430 560 L 0 560 Z" fill="#060A11" opacity={0.58} />
      <path d="M -402 520 Q -338 308 -164 244" fill="none" stroke="#38E8FF" strokeWidth={7} strokeLinecap="round" opacity={0.62} />

      {/* Thick muscular sculpted neck */}
      <path
        d="M -118 158 L 118 158 L 146 312 Q 0 356 -146 312 Z"
        fill={`url(#cm-neck-${uid})`}
        stroke={NOIR_INK_CONTOUR}
        strokeWidth={7}
      />
      {/* Subtle chin cast shadow */}
      <ellipse cx={0} cy={228} rx={118} ry={34} fill="#05070C" opacity={0.78} />

      {/* === ORGANICALLY CURVED DOMED CRANIUM === */}
      <path
        d={headPath}
        fill={`url(#cm-red-${uid})`}
        stroke={NOIR_INK_CONTOUR}
        strokeWidth={9}
        strokeLinejoin="round"
      />

      <g clipPath={`url(#cm-head-clip-${uid})`}>
        {/* Crisp curved spherical radial web meridians converging toward bridge */}
        <g fill="none" stroke="#09070B" strokeWidth={5.2} opacity={0.76}>
          <path d="M 0 -290 L 0 260" />
          <path d="M -88 -276 Q -42 -152 0 -46 Q 42 -152 88 -276" />
          <path d="M -166 -204 Q -84 -120 0 -46 Q 84 -120 166 -204" />
          <path d="M -210 -78 Q -108 -68 0 -46 Q 108 -68 210 -78" />
          <path d="M -194 46 Q -94 4 0 -46 Q 94 4 194 46" />
          <path d="M -134 176 Q -60 72 0 -46 Q 60 72 134 176" />
        </g>
        <g fill="none" stroke="#CBD5E1" strokeWidth={2.0} opacity={0.44}>
          <path d="M -2 -290 L -2 260" />
          <path d="M -86 -274 Q -40 -150 -2 -44 Q 40 -150 86 -274" />
          <path d="M -164 -202 Q -82 -118 -2 -44 Q 82 -118 164 -202" />
          <path d="M -208 -76 Q -106 -66 -2 -44 Q 106 -66 208 -76" />
          <path d="M -192 48 Q -92 6 -2 -44 Q 92 6 192 48" />
        </g>

        {/* Concentric curved concave web rings wrapping sphere */}
        <g fill="none" stroke="#09070B" strokeWidth={4.5} opacity={0.7}>
          <ellipse cx={0} cy={-44} rx={68} ry={76} />
          <ellipse cx={0} cy={-44} rx={124} ry={142} />
          <ellipse cx={0} cy={-44} rx={182} ry={212} />
          <path d="M -216 -124 Q 0 -224 216 -124" />
          <path d="M -178 134 Q 0 184 178 134" />
        </g>
        <g fill="none" stroke="#CBD5E1" strokeWidth={1.8} opacity={0.34}>
          <ellipse cx={-2} cy={-46} rx={68} ry={76} />
          <ellipse cx={-2} cy={-46} rx={124} ry={142} />
          <ellipse cx={-2} cy={-46} rx={182} ry={212} />
        </g>

        {/* Dramatic half-face chiaroscuro core shadow sweeping organically down nose bridge */}
        <path
          d="M 10 -318 C 120 -308 216 -220 218 -74 C 216 96 150 226 0 264 L 18 228 Q -12 108 16 12 Q -18 -54 12 -148 Z"
          fill="#060408"
          opacity={0.68}
        />
        {/* Ambient emerald spill reflecting across shadowed right cheekbone when emeraldSplit > 0 */}
        {em > 0.05 && (
          <ellipse cx={128} cy={12} rx={142} ry={178} fill={`url(#cm-em-bloom-${uid})`} />
        )}
        {/* Upper-left sweeping spherical specular dome rim */}
        <path
          d="M -182 -88 C -178 -226 -86 -288 8 -294"
          fill="none"
          stroke="#7DD3FC"
          strokeWidth={10}
          strokeLinecap="round"
          opacity={0.58}
        />
        <path
          d="M -166 -126 C -152 -208 -90 -264 -18 -276"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={3.5}
          strokeLinecap="round"
          opacity={0.5}
        />
        {/* Subtle far-right bounce rim tracing jaw */}
        <path
          d="M 184 -42 C 176 74 132 180 42 226"
          fill="none"
          stroke={em > 0.15 ? "#2EE59D" : "#38E8FF"}
          strokeWidth={6}
          strokeLinecap="round"
          opacity={0.45 + 0.35 * em}
        />

        {/* Cracks spilling from left lens onto mask shell */}
        {crack > 0.08 && (
          <g opacity={crack}>
            <path
              d="M -176 -124 L -196 -172 L -162 -218 M -166 -18 L -186 44 L -150 94 M -96 24 L -116 88 L -78 138"
              fill="none"
              stroke="#07080D"
              strokeWidth={6.5}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M -176 -124 L -196 -172 L -162 -218 M -166 -18 L -186 44"
              fill="none"
              stroke="#BAE6FD"
              strokeWidth={2.0}
              strokeLinecap="round"
              opacity={0.72}
            />
          </g>
        )}
      </g>

      {/* === LEFT ANGULAR CHROME LENS (SHATTERED) === */}
      <g>
        <polygon
          points="-20,14 -48,-94 -192,-142 -178,-12 -96,36"
          fill="#07080D"
          stroke={NOIR_INK_CONTOUR}
          strokeWidth={6}
          strokeLinejoin="round"
        />
        <g clipPath={`url(#cm-lens-l-clip-${uid})`}>
          <polygon
            points="-28,6 -52,-82 -178,-126 -166,-18 -96,24"
            fill={`url(#cm-lens-l-${uid})`}
          />
          {/* Subtle warped ruined skyline reflection inside chrome glass */}
          <path
            d="M -176 26 L -152 -42 L -126 -24 L -102 -68 L -78 -30 L -50 -62 L -28 26 Z"
            fill="#0F172A"
            opacity={0.44}
          />
          <line
            x1={-124 + sheenX}
            y1={-136}
            x2={-62 + sheenX}
            y2={42}
            stroke="#FFFFFF"
            strokeWidth={16}
            opacity={0.58}
          />
          {/* Shattered spider-web crack fissures inside chrome glass */}
          {crack > 0.05 && (
            <g opacity={crack}>
              <path
                d="M -112 -46 L -162 -106 M -112 -46 L -54 -72 M -112 -46 L -152 -24 M -112 -46 L -92 20 M -112 -46 L -38 -6"
                fill="none"
                stroke="#07080D"
                strokeWidth={5.2}
                strokeLinecap="round"
              />
              <path
                d="M -112 -46 L -162 -106 M -112 -46 L -54 -72 M -112 -46 L -152 -24 M -112 -46 L -92 20"
                fill="none"
                stroke="#E0F2FE"
                strokeWidth={2.0}
                strokeLinecap="round"
                opacity={0.92}
              />
              {/* Fine concentric web ring shatter */}
              <polygon
                points="-138,-72 -88,-66 -76,-28 -106,-10 -140,-28"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth={1.8}
                opacity={0.78}
              />
            </g>
          )}
        </g>
      </g>

      {/* === RIGHT ANGULAR CHROME LENS (HALF-SHADOWED + OPTIONAL EMERALD SPLIT) === */}
      <g>
        {em > 0.08 && (
          <ellipse cx={112} cy={-44} rx={118} ry={88} fill={`url(#cm-em-bloom-${uid})`} />
        )}
        <polygon
          points="20,14 48,-94 192,-142 178,-12 96,36"
          fill="#07080D"
          stroke={NOIR_INK_CONTOUR}
          strokeWidth={6}
          strokeLinejoin="round"
        />
        <g clipPath={`url(#cm-lens-r-clip-${uid})`}>
          <polygon
            points="28,6 52,-82 178,-126 166,-18 96,24"
            fill={`url(#cm-lens-r-${uid})`}
          />
          <path
            d="M 28 24 L 54 -38 L 82 -14 L 114 -56 L 146 -22 L 176 -54 L 178 26 Z"
            fill="#05080F"
            opacity={0.58}
          />
          <line
            x1={76 + sheenX * 0.65}
            y1={-124}
            x2={126 + sheenX * 0.65}
            y2={38}
            stroke={em > 0.2 ? "#A7F3D0" : "#E2E8F0"}
            strokeWidth={11}
            opacity={0.42 + 0.35 * em}
          />
          {/* Razor-sharp diagonal emerald visor reflection slit */}
          {em > 0.06 && (
            <g opacity={em * emPulse}>
              <polygon
                points="46,-14 166,-98 172,-78 52,8"
                fill="#10B981"
                opacity={0.72}
              />
              <polygon
                points="52,-8 164,-90 168,-82 56,0"
                fill="#ECFDF5"
              />
            </g>
          )}
        </g>
      </g>
    </g>
  );
};

/* ============================================================================
 * 4. POD #01 OBSIDIAN CHAMBER — Heavily Backlit Frost-Fogged Stasis Vault Pod
 *    - Label: SPECIMEN #01 // REDACTED on armored base plate
 *    - Twin ominous shadowed hero silhouette contours barely cutting through mist:
 *      left high-collar mystic cloak (Strange echo), right feral cowl-ears (Wolverine echo)
 *    - Smooth rising frost mist plumes + dim emerald/crimson warning LEDs
 * ============================================================================ */

export interface Pod01ObsidianChamberProps {
  frame: number;
  x?: number;
  y?: number;
  scale?: number;
  fogOpacity?: number;
  pulse?: number;
}

export const Pod01ObsidianChamber: React.FC<Pod01ObsidianChamberProps> = ({
  frame,
  x = 0,
  y = 0,
  scale = 1,
  fogOpacity = 0.85,
  pulse = 1,
}) => {
  const uid = sanitizeId(useId());
  const fog = clamp01(fogOpacity);
  const emLed = (0.58 + 0.42 * Math.sin(frame * 0.13)) * pulse;
  const redLed = (0.45 + 0.55 * Math.sin(frame * 0.095 + 1.6)) * pulse;
  const mistLiftA = Math.sin(frame * 0.045) * 18;
  const mistLiftB = Math.cos(frame * 0.038 + 1.1) * 22;

  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${scale.toFixed(3)})`}>
      <defs>
        <radialGradient id={`p1-back-${uid}`} cx="50%" cy="46%" r="58%">
          <stop offset="0%" stopColor="#2EE59D" stopOpacity={0.55 * emLed} />
          <stop offset="48%" stopColor="#065F46" stopOpacity={0.32} />
          <stop offset="100%" stopColor="#030709" stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`p1-glass-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#051311" />
          <stop offset="36%" stopColor="#0B2E27" />
          <stop offset="68%" stopColor="#051614" />
          <stop offset="100%" stopColor="#020708" />
        </linearGradient>
        <linearGradient id={`p1-metal-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#334155" />
          <stop offset="35%" stopColor="#1E293B" />
          <stop offset="72%" stopColor="#0F172A" />
          <stop offset="100%" stopColor="#06090F" />
        </linearGradient>
        <linearGradient id={`p1-mist-${uid}`} x1="0%" y1="100%" x2="0%" y2="0%">
          <stop offset="0%" stopColor="#A7F3D0" stopOpacity={0.62 * fog} />
          <stop offset="46%" stopColor="#34D399" stopOpacity={0.28 * fog} />
          <stop offset="100%" stopColor="#065F46" stopOpacity={0} />
        </linearGradient>
        <clipPath id={`p1-inner-clip-${uid}`}>
          <rect x={-196} y={-284} width={392} height={540} rx={24} />
        </clipPath>
      </defs>

      {/* Heavy obsidian emerald atmospheric backlight */}
      <ellipse cx={0} cy={-24} rx={360} ry={430} fill={`url(#p1-back-${uid})`} />

      {/* Heavy vault cooling conduits flanking both outer edges */}
      {[-1, 1].map((side) => (
        <g key={side} transform={`scale(${side} 1)`}>
          <path
            d="M 218 -276 L 268 -248 L 268 232 L 222 258"
            fill="none"
            stroke={NOIR_INK_CONTOUR}
            strokeWidth={34}
            strokeLinejoin="round"
          />
          <path
            d="M 218 -276 L 268 -248 L 268 232 L 222 258"
            fill="none"
            stroke="#1E293B"
            strokeWidth={22}
            strokeLinejoin="round"
          />
          <path
            d="M 262 -242 L 262 228"
            fill="none"
            stroke="#2EE59D"
            strokeWidth={3.5}
            opacity={0.48 * emLed}
          />
          {[-180, -40, 100].map((cy) => (
            <rect
              key={cy}
              x={248}
              y={cy}
              width={40}
              height={18}
              rx={4}
              fill="#334155"
              stroke={NOIR_INK_CONTOUR}
              strokeWidth={3.5}
            />
          ))}
        </g>
      ))}

      {/* Main outer obsidian armored stasis frame */}
      <path
        d="M -212 -324 L 212 -324 L 244 -278 L 244 276 L 216 324 L -216 324 L -244 276 L -244 -278 Z"
        fill={`url(#p1-metal-${uid})`}
        stroke={NOIR_INK_CONTOUR}
        strokeWidth={9}
        strokeLinejoin="round"
      />
      {/* Top armored dome cap & warning LED array */}
      <path
        d="M -178 -378 L 178 -378 L 216 -324 L -216 -324 Z"
        fill="#0F172A"
        stroke={NOIR_INK_CONTOUR}
        strokeWidth={7}
      />
      <rect x={-106} y={-356} width={212} height={18} rx={5} fill="#06090F" stroke="#334155" strokeWidth={2.5} />
      {[-76, -42, -8, 26, 60].map((lx, idx) => (
        <rect
          key={lx}
          x={lx}
          y={-352}
          width={22}
          height={10}
          rx={2}
          fill={idx === 2 || idx === 4 ? "#EF4444" : "#2EE59D"}
          opacity={idx === 2 || idx === 4 ? redLed : emLed}
        />
      ))}

      {/* === SMOKED GLASS INTERIOR + TWIN OMINOUS HERO SILHOUETTES === */}
      <rect
        x={-196}
        y={-284}
        width={392}
        height={540}
        rx={24}
        fill={`url(#p1-glass-${uid})`}
        stroke={NOIR_INK_CONTOUR}
        strokeWidth={6}
      />

      <g clipPath={`url(#p1-inner-clip-${uid})`}>
        {/* Eerie internal vertical backlight spine */}
        <rect x={-96} y={-284} width={192} height={540} fill="#2EE59D" opacity={0.12 * emLed} />
        <line x1={0} y1={-284} x2={0} y2={256} stroke="#34D399" strokeWidth={2.5} opacity={0.16} />

        {/* Left Shadowed Silhouette: High-collar mystic cloak (Strange echo — eerie & mysterious) */}
        <g transform="translate(-88 18)" opacity={0.88}>
          <path
            d="M -92 248 Q -98 112 -64 46 L -78 -34 Q -84 -92 -42 -118 Q -38 -74 -26 -58 Q -2 -74 20 -58 Q 34 -76 38 -118 Q 76 -92 70 -34 L 56 46 Q 92 114 82 248 Z"
            fill="#020607"
          />
          {/* Subtle sculptural rim trace highlighting iconic high collar ONLY */}
          <path
            d="M -78 -34 Q -82 -90 -42 -116 Q -38 -80 -28 -62 M 38 -116 Q 74 -88 68 -34"
            fill="none"
            stroke="#5EEAD4"
            strokeWidth={2.8}
            strokeLinecap="round"
            opacity={0.44 * emLed}
          />
          {/* Sculpted head crown outline tucked inside collar shadow */}
          <path
            d="M -26 -58 C -30 -106 24 -106 20 -58 Q 16 -24 -4 -18 Q -22 -24 -26 -58 Z"
            fill="#040B0D"
          />
          {/* Whisper-faint warm amber medallion pinpoint buried deep in fog */}
          <circle cx={-3} cy={22} r={9} fill="#F59E0B" opacity={0.28 * redLed} />
          <circle cx={-3} cy={22} r={3.2} fill="#FEF08A" opacity={0.42 * redLed} />
        </g>

        {/* Right Shadowed Silhouette: Broad hunched feral hero with cowl-ears (Wolverine echo) */}
        <g transform="translate(86 30)" opacity={0.9}>
          <path
            d="M -88 238 Q -92 108 -72 52 Q -52 12 -30 4 Q -36 -38 -42 -64 L -62 -112 Q -28 -96 -14 -72 Q 0 -76 14 -72 Q 28 -98 62 -112 L 42 -64 Q 36 -38 30 4 Q 58 18 76 58 Q 92 118 88 238 Z"
            fill="#020607"
          />
          {/* Subtle emerald edge catchlight carving iconic pointed cowl-ear tips */}
          <path
            d="M -42 -64 L -62 -110 Q -30 -94 -14 -72 M 14 -72 Q 30 -96 62 -110 L 42 -64"
            fill="none"
            stroke="#5EEAD4"
            strokeWidth={2.8}
            strokeLinecap="round"
            opacity={0.48 * emLed}
          />
          {/* Whisper-thin three parallel brushed steel claw glints barely visible in lower mist */}
          <g stroke="#E2E8F0" strokeWidth={2.1} strokeLinecap="round" opacity={0.34 * emLed}>
            <line x1={-46} y1={116} x2={-58} y2={164} />
            <line x1={-34} y1={120} x2={-44} y2={170} />
            <line x1={-22} y1={122} x2={-30} y2={172} />
          </g>
        </g>

        {/* Layered rising cryogenic frost mist plumes shrouding figures mysteriously */}
        <path
          d={`M -210 264 Q -130 ${106 + mistLiftA} -28 ${128 - mistLiftA * 0.5} Q 76 ${82 + mistLiftB} 210 ${122 + mistLiftA} L 210 264 Z`}
          fill={`url(#p1-mist-${uid})`}
        />
        <path
          d={`M -210 264 Q -96 ${18 + mistLiftB} 18 ${58 - mistLiftB * 0.4} Q 114 ${6 + mistLiftA} 210 ${44 - mistLiftA * 0.5} L 210 264 Z`}
          fill={`url(#p1-mist-${uid})`}
          opacity={0.62}
        />
        <path
          d={`M -210 264 Q -120 ${-48 - mistLiftA} 0 ${-16 + mistLiftB} Q 124 ${-62 + mistLiftA} 210 ${-22 - mistLiftB} L 210 264 Z`}
          fill={`url(#p1-mist-${uid})`}
          opacity={0.28}
        />

        {/* Curved glass glare highlights & etched measurement notches */}
        <rect x={-172} y={-266} width={22} height={492} rx={10} fill="#E0F7FF" opacity={0.12} />
        <rect x={156} y={-266} width={10} height={492} rx={5} fill="#A7F3D0" opacity={0.14} />
        {[-210, -140, -70, 0, 70, 140].map((ty) => (
          <line key={ty} x1={-194} y1={ty} x2={-172} y2={ty} stroke="#5EEAD4" strokeWidth={2.5} opacity={0.34} />
        ))}
      </g>

      {/* Heavy Armored Base Pedestal + Engraved Label Plate (+48px wider bezel) */}
      <path
        d="M -282 276 L 282 276 L 302 366 L -302 366 Z"
        fill="#0F172A"
        stroke={NOIR_INK_CONTOUR}
        strokeWidth={8}
        strokeLinejoin="round"
      />
      <rect
        x={-238}
        y={292}
        width={476}
        height={56}
        rx={8}
        fill="#060A0F"
        stroke="#334155"
        strokeWidth={3.5}
      />
      {/* Corner pedestal indicator LEDs */}
      <circle cx={-216} cy={320} r={6} fill="#EF4444" opacity={redLed} />
      <circle cx={216} cy={320} r={6} fill="#2EE59D" opacity={emLed} />
      <text
        x={0}
        y={328}
        textAnchor="middle"
        fontFamily="JetBrainsMono, 'Courier New', monospace"
        fontSize={21}
        fontWeight={800}
        letterSpacing={1.9}
        fill="#A7F3D0"
        opacity={0.95}
      >
        SPECIMEN #01 // REDACTED
      </text>
    </g>
  );
};

/* ============================================================================
 * 5. CLEAN VERTICAL BUGLE SKYLINE — Part-2 Callback (ZERO modulo strobes!)
 *    - Smooth Math.sin neon modulation, lowered horizon y = 1420
 *    - Single weathered WEEKLY BUGLE marquee inside x <= 910
 *    - 1.30x blurred foreground steel girders
 * ============================================================================ */

export interface CleanVerticalBugleSkylineProps {
  frame: number;
  cameraX?: number;
  cameraY?: number;
  marqueeFocus?: boolean;
  horizonY?: number;
  showGliders?: boolean;
}

export const CleanVerticalBugleSkyline: React.FC<CleanVerticalBugleSkylineProps> = ({
  frame,
  cameraX = 0,
  cameraY = 0,
  marqueeFocus = false,
  horizonY = 1420,
  showGliders = true,
}) => {
  const uid = sanitizeId(useId());
  const far = computeDepthPlaneOffset(cameraX, cameraY, "far");
  const mid = computeDepthPlaneOffset(cameraX, cameraY, "mid");
  const fg = computeDepthPlaneOffset(cameraX, cameraY, "foreground");
  // Smooth continuous breathing glow + gentle brownout dip (ZERO frame modulo!)
  const neonGlow = 0.78 + 0.22 * Math.sin(frame * 0.19 + Math.sin(frame * 0.07) * 1.4);
  const softBrownout = 0.86 + 0.14 * Math.sin(frame * 0.085 + 0.6);

  const towers: readonly [number, number, number, boolean, boolean][] = [
    [-160, 480, 175, true, true],
    [25, 620, 140, false, false],
    [175, 340, 185, true, false],
    [370, 520, 145, false, true],
    [525, 290, 195, true, false],
    [730, 540, 150, false, false],
    [890, 380, 175, true, true],
    [1070, 560, 180, false, false],
  ];

  const litWindowCoords: readonly [number, number][] = [
    [0, 1],
    [1, 3],
    [2, 0],
    [0, 4],
    [2, 2],
    [1, 0],
    [2, 4],
    [0, 2],
  ];

  return (
    <g>
      <defs>
        <linearGradient id={`cbny-sky-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#080E1C" />
          <stop offset="40%" stopColor="#3B141F" />
          <stop offset="68%" stopColor="#9A3412" />
          <stop offset="84%" stopColor="#C2410C" />
          <stop offset="100%" stopColor="#09060C" />
        </linearGradient>
        <radialGradient id={`cbny-fire-${uid}`} cx="44%" cy="68%" r="58%">
          <stop offset="0%" stopColor="#FDBA74" stopOpacity={0.54} />
          <stop offset="42%" stopColor="#FB923C" stopOpacity={0.34} />
          <stop offset="72%" stopColor="#EA580C" stopOpacity={0.18} />
          <stop offset="100%" stopColor="#09060C" stopOpacity={0} />
        </radialGradient>
        <filter id={`cbny-fgblur-${uid}`} x="-15%" y="-15%" width="130%" height="130%">
          <feGaussianBlur stdDeviation={fg.blurPx} />
        </filter>
      </defs>

      <rect x={-220} y={-220} width={1520} height={2360} fill={`url(#cbny-sky-${uid})`} />
      <rect x={-220} y={-220} width={1520} height={2360} fill={`url(#cbny-fire-${uid})`} />

      {/* Far plane (0.45x): tall ruined NY skyline + gliders */}
      <g transform={`translate(${far.x.toFixed(2)} ${far.y.toFixed(2)})`}>
        {towers.map(([bx, by, bw, jagged, waterTower], i) => (
          <g key={i}>
            <rect
              x={bx}
              y={by}
              width={bw}
              height={horizonY + 80 - by}
              fill="#111724"
              stroke={NOIR_INK_CONTOUR}
              strokeWidth={3.5}
            />
            {jagged && (
              <polygon
                points={`${bx},${by} ${bx + bw * 0.35},${by - 28} ${bx + bw * 0.65},${by + 16} ${bx + bw},${by - 12} ${bx + bw},${by + 12} ${bx},${by + 12}`}
                fill="#111724"
              />
            )}
            {waterTower && (
              <g transform={`translate(${bx + bw * 0.5} ${by - 48})`}>
                <line x1={-16} y1={48} x2={-11} y2={10} stroke="#090D16" strokeWidth={5} />
                <line x1={16} y1={48} x2={11} y2={10} stroke="#090D16" strokeWidth={5} />
                <rect x={-24} y={-20} width={48} height={32} fill="#182132" />
                <polygon points="-29,-20 0,-42 29,-20" fill="#0B101A" />
              </g>
            )}
            {litWindowCoords.map(([col, row], wi) => {
              const wx = bx + 18 + col * ((bw - 44) / 2.2);
              const wy = by + 38 + row * 94;
              if (wy > horizonY - 60) return null;
              const isWarm = Math.sin(i * 2.1 + wi * 1.7) > 0.12;
              return (
                <rect
                  key={wi}
                  x={wx}
                  y={wy}
                  width={18}
                  height={28}
                  fill={isWarm ? "#FFAE42" : "#070A12"}
                  opacity={isWarm ? 0.52 * softBrownout : 0.72}
                />
              );
            })}
          </g>
        ))}

        {showGliders && <GoblinGliderSquad frame={frame} count={3} originY={185} scale={0.68} />}
      </g>

      {/* Mid plane (0.75x): weathered Bugle rooftop + SINGLE WEEKLY BUGLE marquee inside x <= 910 */}
      <g transform={`translate(${mid.x.toFixed(2)} ${mid.y.toFixed(2)})`}>
        <g
          transform={
            marqueeFocus
              ? "translate(462 630) rotate(-3.2) scale(1.2) translate(-462 -630)"
              : undefined
          }
        >
          <rect
            x={160}
            y={560}
            width={610}
            height={horizonY + 120 - 560}
            fill="#0D121D"
            stroke={NOIR_INK_CONTOUR}
            strokeWidth={6}
          />
          <path
            d="M 210 560 L 265 445 L 430 445 L 485 560 M 445 560 L 500 445 L 665 445 L 720 560"
            fill="none"
            stroke="#334155"
            strokeWidth={7}
          />
          <line x1={230} y1={502} x2={700} y2={502} stroke="#475569" strokeWidth={4} />
          <g stroke="#1E293B" strokeWidth={5.5} fill="none">
            <line x1={186} y1={760} x2={186} y2={1260} />
            <line x1={250} y1={760} x2={250} y2={1260} />
            {[800, 920, 1040, 1160].map((fy) => (
              <path key={fy} d={`M 172 ${fy} L 264 ${fy} M 186 ${fy} L 250 ${fy + 96}`} />
            ))}
          </g>
          {/* Single clean weathered WEEKLY BUGLE neon marquee strictly x <= 910 */}
          <g transform="translate(465 628) rotate(-2.2)">
            <rect
              x={-282}
              y={-68}
              width={564}
              height={136}
              rx={12}
              fill="#141013"
              stroke="#78350F"
              strokeWidth={14}
            />
            <rect
              x={-266}
              y={-52}
              width={532}
              height={104}
              rx={6}
              fill="#221312"
              stroke="#FFAE42"
              strokeWidth={4.5}
              opacity={softBrownout}
            />
            <path d="M 190 -48 L 258 -12 M -258 34 L -188 48" stroke="#09070B" strokeWidth={14} opacity={0.48} />
            <text
              x={0}
              y={22}
              textAnchor="middle"
              fontFamily="Impact, 'Arial Black', sans-serif"
              fontSize={62}
              letterSpacing={4}
              fill={neonGlow > 0.86 ? "#FEF08A" : "#F59E0B"}
              opacity={softBrownout}
            >
              WEEKLY BUGLE
            </text>
          </g>
          <path d="M -200 1080 Q 340 930 780 1050" fill="none" stroke="#CBD5E1" strokeWidth={3.5} opacity={0.42} />
        </g>

        {/* Lowered horizon street rubble plane (y = 1420) */}
        <rect x={-220} y={horizonY} width={1520} height={740} fill="#06080E" />
        <line
          x1={-220}
          y1={horizonY}
          x2={1300}
          y2={horizonY}
          stroke="#FFAE42"
          strokeWidth={4}
          opacity={0.55}
        />
      </g>

      {/* Foreground framing (1.30x blurred steel girders) */}
      <g
        transform={`translate(${fg.x.toFixed(2)} ${fg.y.toFixed(2)})`}
        filter={`url(#cbny-fgblur-${uid})`}
        opacity={0.86}
      >
        <polygon points="-240,2140 -240,240 62,240 12,2140" fill="#04050A" />
        <polygon points="-14,-140 84,-140 24,780 -44,780" fill="#05070D" />
        <line
          x1={38}
          y1={140}
          x2={-18}
          y2={760}
          stroke="#1E293B"
          strokeWidth={5}
          strokeDasharray="18 28"
          opacity={0.4}
        />
        <polygon points="1320,2140 1320,1160 1030,1440 990,2140" fill="#04050A" />
      </g>
    </g>
  );
};

/* ============================================================================
 * 6. PART 1 REWIND VHS OVERLAY — Crisp 10f Analog Scanline Flash
 *    - Pure-code horizontal tracking bars & smooth chromatic split slices
 *    - Badge top-safe inside y = 290..360, x <= 910, fades smoothly out by f=10
 * ============================================================================ */

export interface Part1RewindVHSOverlayProps {
  localFrame: number;
  durationFrames?: number;
  label?: string;
}

export const Part1RewindVHSOverlay: React.FC<Part1RewindVHSOverlayProps> = ({
  localFrame,
  durationFrames = 10,
  label = "<< PART 1 REWIND",
}) => {
  const uid = sanitizeId(useId());
  if (localFrame >= durationFrames || localFrame < 0) {
    return null;
  }
  const t = clamp01(localFrame / Math.max(1, durationFrames));
  const fade = 1 - t * t;
  const bandY1 = 420 + Math.sin(localFrame * 1.45) * 280;
  const bandY2 = 1060 + Math.cos(localFrame * 1.85) * 320;
  const driftX = Math.sin(localFrame * 2.1) * 16;

  return (
    <g opacity={fade} pointerEvents="none">
      <defs>
        <pattern id={`rw-scan-${uid}`} width={10} height={10} patternUnits="userSpaceOnUse">
          <rect width={10} height={3} fill="#FFFFFF" opacity={0.14} />
          <rect y={3} width={10} height={7} fill="#000000" opacity={0.22} />
        </pattern>
      </defs>

      {/* Subtle full-screen analog scanlines + faint flash wash */}
      <rect width={1080} height={1920} fill="#08141E" opacity={0.28 * fade} />
      <rect width={1080} height={1920} fill={`url(#rw-scan-${uid})`} />

      {/* Horizontal VHS tracking distortion bars + chromatic split lines */}
      <rect x={0} y={bandY1} width={1080} height={26} fill="#38E8FF" opacity={0.24} />
      <rect x={driftX} y={bandY1 + 26} width={1080} height={10} fill="#FFFFFF" opacity={0.38} />
      <rect x={-driftX} y={bandY2} width={1080} height={18} fill="#FF3355" opacity={0.22} />
      <rect x={0} y={bandY2 - 8} width={1080} height={5} fill="#2EE59D" opacity={0.36} />

      {/* Top-safe monospace rewind badge (y = 290..360, strictly x <= 910) */}
      <g transform={`translate(${(455 + driftX * 0.25).toFixed(1)} 325)`}>
        <rect
          x={-234}
          y={-44}
          width={468}
          height={88}
          rx={14}
          fill="#FF2244"
          opacity={0.28}
        />
        <rect
          x={-224}
          y={-34}
          width={448}
          height={68}
          rx={10}
          fill="#060A12"
          opacity={0.94}
          stroke="#38E8FF"
          strokeWidth={4}
        />
        <rect x={-216} y={-26} width={432} height={52} rx={6} fill="none" stroke="#FF4466" strokeWidth={3.2} opacity={0.9} />
        <text
          x={0}
          y={11}
          textAnchor="middle"
          fontFamily="JetBrainsMono, 'Courier New', monospace"
          fontSize={31}
          fontWeight={900}
          letterSpacing={2.8}
          fill="#E0F7FF"
        >
          {label}
        </text>
      </g>
    </g>
  );
};

/* ============================================================================
 * 7. CRIMSON CLUE BRACKET — Animated Corner Reticle + Curved Leader Tag
 *    - Locks directly onto Strange / Wolverine flanking pods in Part 1 Vault
 * ============================================================================ */

export interface CrimsonClueBracketProps {
  x: number;
  y: number;
  width: number;
  height: number;
  label: string;
  localFrame: number;
  leaderToX?: number;
  leaderToY?: number;
}

export const CrimsonClueBracket: React.FC<CrimsonClueBracketProps> = ({
  x,
  y,
  width,
  height,
  label,
  localFrame,
  leaderToX,
  leaderToY,
}) => {
  const lockT = easeOutCubic(Math.max(0, localFrame) / 8);
  const scaleLock = 1.24 - 0.24 * lockT;
  const cx = x + width * 0.5;
  const cy = y + height * 0.5;
  const w = width * scaleLock;
  const h = height * scaleLock;
  const left = cx - w * 0.5;
  const right = cx + w * 0.5;
  const top = cy - h * 0.5;
  const bottom = cy + h * 0.5;
  const corner = Math.max(20, Math.min(44, Math.min(w, h) * 0.26));
  const pulse = 0.72 + 0.28 * Math.sin(localFrame * 0.22);

  const tagW = Math.max(176, label.length * 16 + 44);
  const rawTx = leaderToX ?? Math.min(Math.max(cx, 118 + tagW * 0.5), 886 - tagW * 0.5);
  const tagCx = Math.min(Math.max(rawTx, 28 + tagW * 0.5), 896 - tagW * 0.5);
  const tagCy = leaderToY ?? Math.max(255, top - 62);

  const anchorX = tagCx < cx ? left : right;
  const anchorY = top + h * 0.22;
  const midX = (anchorX + tagCx) * 0.5;
  const midY = Math.min(anchorY, tagCy) - 18;

  const corners: readonly string[] = [
    `M ${left} ${top + corner} L ${left} ${top} L ${left + corner} ${top}`,
    `M ${right - corner} ${top} L ${right} ${top} L ${right} ${top + corner}`,
    `M ${left} ${bottom - corner} L ${left} ${bottom} L ${left + corner} ${bottom}`,
    `M ${right - corner} ${bottom} L ${right} ${bottom} L ${right} ${bottom - corner}`,
  ];

  return (
    <g opacity={clamp01(localFrame / 4 + 0.12)} pointerEvents="none">
      {/* Subtle dashed targeting perimeter */}
      <rect
        x={left}
        y={top}
        width={w}
        height={h}
        fill="#FF2244"
        fillOpacity={0.07 * pulse}
        stroke="#FF3355"
        strokeWidth={2.5}
        strokeDasharray="12 10"
        opacity={0.76 * lockT}
      />
      {/* Heavy comic ink-backed crimson corner L-brackets */}
      {corners.map((d, idx) => (
        <g key={idx}>
          <path d={d} fill="none" stroke="#07080D" strokeWidth={13} strokeLinecap="square" strokeLinejoin="miter" />
          <path d={d} fill="none" stroke="#FF2244" strokeWidth={6.5} strokeLinecap="square" strokeLinejoin="miter" />
        </g>
      ))}
      {/* Curved leader line connecting bracket directly to callout label */}
      <path
        d={`M ${anchorX.toFixed(1)} ${anchorY.toFixed(1)} Q ${midX.toFixed(1)} ${midY.toFixed(1)} ${tagCx.toFixed(1)} ${tagCy.toFixed(1)}`}
        fill="none"
        stroke="#07080D"
        strokeWidth={9}
        strokeLinecap="round"
      />
      <path
        d={`M ${anchorX.toFixed(1)} ${anchorY.toFixed(1)} Q ${midX.toFixed(1)} ${midY.toFixed(1)} ${tagCx.toFixed(1)} ${tagCy.toFixed(1)}`}
        fill="none"
        stroke="#FF3355"
        strokeWidth={4}
        strokeLinecap="round"
      />
      <circle cx={anchorX} cy={anchorY} r={6} fill="#FFFFFF" stroke="#FF2244" strokeWidth={3} />

      {/* Crisp stenciled label pill strictly clamped inside x <= 896 */}
      <g transform={`translate(${tagCx.toFixed(1)} ${tagCy.toFixed(1)})`}>
        <rect
          x={-tagW * 0.5}
          y={-24}
          width={tagW}
          height={48}
          rx={7}
          fill="#09080F"
          stroke="#FF3355"
          strokeWidth={4}
        />
        <text
          x={0}
          y={8}
          textAnchor="middle"
          fontFamily="JetBrainsMono, 'Courier New', monospace"
          fontSize={22}
          fontWeight={900}
          letterSpacing={1.8}
          fill="#FFFFFF"
        >
          {label}
        </text>
      </g>
    </g>
  );
};
