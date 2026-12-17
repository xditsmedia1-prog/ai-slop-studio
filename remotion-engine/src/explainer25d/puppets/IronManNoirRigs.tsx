import React, { useId } from "react";
import { interpolate } from "remotion";
import {
  DOOMSDAY_PALETTE,
} from "./DoomsdayRigs";
import {
  BrowExpression,
  ShadowEdgeEllipse,
  ShadowEdgePath,
  ShadowEdgeRect,
  WARM_INK,
  buildCartoonMouthSpec,
  buildWedgeBrowPath,
  clamp,
  isBlinking,
  variableInkStyle,
} from "./puppetCraft";

export const IRONMAN_NOIR_PALETTE = {
  ink: WARM_INK,
  cyanRim: "#45D8FF",
  cyanCore: "#E0F7FF",
  volcanicDark: "#140A0B",
  volcanicLava: "#C2410C",
  stormNavy: "#08121E",
  stormSlate: "#162638",
  flightSuitLit: "#6E1D1B",
  flightSuitShadow: "#320B0A",
  flightCharcoal: "#1E2025",
  flightCharcoalDark: "#101216",
  harnessWeb: "#2A2E36",
  silverClip: "#CBD4D9",
  silverClipShadow: "#6E7880",
  hullSilverLit: "#B8C0C6",
  hullSilverMid: "#828C94",
  hullSilverDark: "#5C646B",
  hullCrimsonLit: "#5A1614",
  hullCrimsonDark: "#2A0B0A",
  tonySkinKey: "#DF9263",
  tonySkinMid: "#B66A43",
  tonySkinShadow: "#381B12",
  tonyHairDark: "#1A1412",
  tonyHairLit: "#3B2C26",
  amberDisplay: "#F59E0B",
  amberDisplayLit: "#FDE68A",
  reedBlueLit: "#294D7A",
  reedBlueDark: "#122138",
  reedSkin: "#C99678",
  reedSkinShadow: "#4A2E25",
  reedTemple: "#94A3B8",
} as const;

/* ============================================================================
 * 1. FRACTURED PATCHWORK BATTLEWORLD BACKDROP (BEAT 1 & BEAT 2)
 * ============================================================================ */

export const BattleworldPlanetNoirBackdrop: React.FC<{
  frame: number;
  horizonY?: number;
  mode?: "orbital_curve" | "jagged_crash";
}> = ({ frame, horizonY = 1452, mode = "orbital_curve" }) => {
  const uid = useId().replace(/:/g, "");
  const rimPulse = 0.78 + 0.22 * Math.sin(frame * 0.08);
  const lavaPulse = 0.65 + 0.35 * Math.sin(frame * 0.12);

  return (
    <g>
      <defs>
        <linearGradient id={`bwNoirSky-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#050912" />
          <stop offset="52%" stopColor="#0D192B" />
          <stop offset="100%" stopColor="#14090B" />
        </linearGradient>
        <radialGradient id={`bwCyanAtmos-${uid}`} cx="78%" cy="44%" r="58%">
          <stop offset="0%" stopColor={IRONMAN_NOIR_PALETTE.cyanRim} stopOpacity={0.38 * rimPulse} />
          <stop offset="55%" stopColor="#0284C7" stopOpacity={0.14 * rimPulse} />
          <stop offset="100%" stopColor="#050912" stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`bwVolcanicGlow-${uid}`} cx="22%" cy="62%" r="52%">
          <stop offset="0%" stopColor="#EA580C" stopOpacity={0.34 * lavaPulse} />
          <stop offset="65%" stopColor="#7C2D12" stopOpacity={0.12 * lavaPulse} />
          <stop offset="100%" stopColor="#140A0B" stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`bwNoirFloor-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1A1520" />
          <stop offset="100%" stopColor="#07070C" />
        </linearGradient>
        <linearGradient id={`bwHorizonMolten-${uid}`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#EA580C" stopOpacity={0.34 * lavaPulse} />
          <stop offset="42%" stopColor="#0284C7" stopOpacity={0.2 * rimPulse} />
          <stop offset="100%" stopColor="#050912" stopOpacity={0} />
        </linearGradient>
        <filter id={`bwMoltenBlur-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
      </defs>

      {/* >=160px overscan rect */}
      <rect x={-200} y={-220} width={1480} height={2360} fill={`url(#bwNoirSky-${uid})`} />
      <rect x={-200} y={-220} width={1480} height={2360} fill={`url(#bwCyanAtmos-${uid})`} />
      <rect x={-200} y={-220} width={1480} height={2360} fill={`url(#bwVolcanicGlow-${uid})`} />

      {/* Distant starfield */}
      {Array.from({ length: 28 }).map((_, i) => {
        const sx = ((i * 199 + 40) % 1260) - 90;
        const sy = ((i * 137 + 30) % 1180) - 60;
        const tw = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(frame * 0.08 + i * 1.3));
        return <circle key={`bws-${i}`} cx={sx} cy={sy} r={1.8 + (i % 3) * 1.1} fill="#E2E8F0" opacity={tw} />;
      })}

      {mode === "orbital_curve" ? (
        <g>
          {/* Fractured patchwork Battleworld curving across the frame */}
          <path
            d="M -180 1180 Q 480 460 1260 980 L 1260 1620 L -180 1620 Z"
            fill="#0A0E17"
            stroke={WARM_INK}
            strokeWidth={6}
          />
          {/* Left dark rocky/volcanic landmass with molten magma fissures */}
          <path
            d="M -160 1190 Q 210 780 510 760 L 420 1440 L -160 1440 Z"
            fill={IRONMAN_NOIR_PALETTE.volcanicDark}
          />
          <path
            d="M 40 1140 L 160 1020 L 245 1065 L 330 925 M 115 1290 L 265 1170 L 365 1220"
            fill="none"
            stroke="#EA580C"
            strokeWidth={5.5}
            strokeLinecap="round"
            opacity={0.78 * lavaPulse}
          />
          {/* Patchwork continent fracture seams */}
          <path
            d="M 420 760 L 580 940 L 535 1220 M 580 940 L 890 890 L 1060 1060"
            fill="none"
            stroke="#38BDF8"
            strokeWidth={3.5}
            strokeLinecap="round"
            opacity={0.45}
          />
          {/* Swirling storm clouds across mid-horizon */}
          <path
            d="M -140 840 Q 240 660 590 730 Q 880 790 1220 720"
            fill="none"
            stroke="#94A3B8"
            strokeWidth={22}
            strokeLinecap="round"
            opacity={0.14}
          />
          <path
            d="M -120 960 Q 320 790 680 860 Q 940 905 1240 850"
            fill="none"
            stroke="#38BDF8"
            strokeWidth={14}
            strokeLinecap="round"
            opacity={0.18}
          />
          {/* Bright cyan atmospheric rim (#45D8FF) curving along the right horizon */}
          <path
            d="M -180 1180 Q 480 460 1260 980"
            fill="none"
            stroke={IRONMAN_NOIR_PALETTE.cyanRim}
            strokeWidth={12}
            opacity={0.48 * rimPulse}
          />
          <path
            d="M 280 825 Q 680 615 1260 980"
            fill="none"
            stroke="#E0F7FF"
            strokeWidth={4.5}
            opacity={0.85 * rimPulse}
          />
        </g>
      ) : (
        /* Beat 2: Layered jagged Battleworld ridge with molten/atmospheric horizon glow */
        <g>
          {/* Faint molten & atmospheric horizon glow behind ridges */}
          <rect x={-200} y={horizonY - 420} width={1480} height={420} fill={`url(#bwHorizonMolten-${uid})`} />

          {/* Storm cloud bands */}
          <path
            d="M -180 440 Q 260 340 660 420 Q 940 480 1240 390"
            fill="none"
            stroke="#475569"
            strokeWidth={42}
            strokeLinecap="round"
            opacity={0.24}
          />
          <path
            d="M -160 620 Q 340 510 740 600 Q 1020 655 1240 570"
            fill="none"
            stroke={IRONMAN_NOIR_PALETTE.cyanRim}
            strokeWidth={18}
            strokeLinecap="round"
            opacity={0.18}
          />

          {/* Distant storm-slate jagged mountain ridge */}
          <path
            d={`M -200 ${horizonY} L -95 ${horizonY - 310} L 20 ${horizonY - 235} L 145 ${horizonY - 420} L 260 ${horizonY - 270} L 385 ${horizonY - 365} L 520 ${horizonY - 210} L 680 ${horizonY - 440} L 810 ${horizonY - 250} L 975 ${horizonY - 395} L 1110 ${horizonY - 245} L 1280 ${horizonY - 330} L 1280 ${horizonY} Z`}
            fill="#101A2B"
            stroke="#1E293B"
            strokeWidth={3}
          />
          {/* Subtle cyan atmospheric ridge rim highlights */}
          <path
            d={`M 145 ${horizonY - 420} L 260 ${horizonY - 270} M 385 ${horizonY - 365} L 520 ${horizonY - 210} M 680 ${horizonY - 440} L 810 ${horizonY - 250} M 975 ${horizonY - 395} L 1110 ${horizonY - 245}`}
            fill="none"
            stroke={IRONMAN_NOIR_PALETTE.cyanRim}
            strokeWidth={3}
            opacity={0.34 * rimPulse}
          />

          {/* Midground fractured basalt ridge + faint molten fissures */}
          <path
            d={`M -200 ${horizonY} L -110 ${horizonY - 215} L -10 ${horizonY - 285} L 95 ${horizonY - 175} L 210 ${horizonY - 295} L 330 ${horizonY - 155} L 455 ${horizonY - 245} L 595 ${horizonY - 140} L 740 ${horizonY - 260} L 885 ${horizonY - 175} L 1030 ${horizonY - 290} L 1165 ${horizonY - 165} L 1280 ${horizonY - 220} L 1280 ${horizonY} Z`}
            fill="#0A0E17"
            stroke={WARM_INK}
            strokeWidth={4.2}
          />
          <g filter={`url(#bwMoltenBlur-${uid})`} opacity={0.48 * lavaPulse}>
            <path
              d={`M -30 ${horizonY - 140} L 85 ${horizonY - 95} L 185 ${horizonY - 135} M 260 ${horizonY - 80} L 365 ${horizonY - 45} M 665 ${horizonY - 115} L 760 ${horizonY - 75} L 860 ${horizonY - 105}`}
              fill="none"
              stroke="#EA580C"
              strokeWidth={8}
              strokeLinecap="round"
            />
          </g>
          <path
            d={`M -30 ${horizonY - 140} L 85 ${horizonY - 95} L 185 ${horizonY - 135} M 260 ${horizonY - 80} L 365 ${horizonY - 45} M 665 ${horizonY - 115} L 760 ${horizonY - 75} L 860 ${horizonY - 105}`}
            fill="none"
            stroke="#FB923C"
            strokeWidth={2.8}
            strokeLinecap="round"
            opacity={0.72 * lavaPulse}
          />

          {/* Foreground impact valley crags */}
          <path
            d={`M -200 ${horizonY} L -60 ${horizonY - 125} L 45 ${horizonY - 72} L 155 ${horizonY - 142} L 295 ${horizonY - 48} L 440 ${horizonY - 18} L 615 ${horizonY - 52} L 795 ${horizonY - 130} L 930 ${horizonY - 68} L 1085 ${horizonY - 148} L 1280 ${horizonY - 88} L 1280 ${horizonY} Z`}
            fill="#070910"
            stroke={WARM_INK}
            strokeWidth={4}
          />
        </g>
      )}

      {/* Lowered ground deck (horizonY in [1380..1460]) */}
      <rect x={-200} y={horizonY} width={1480} height={800} fill={`url(#bwNoirFloor-${uid})`} />
      <rect x={-200} y={horizonY - 6} width={1480} height={12} fill={IRONMAN_NOIR_PALETTE.cyanRim} opacity={0.74} />
    </g>
  );
};

/* ============================================================================
 * 2. BURNING ESCAPE POD & DEBRIS (BEAT 2)
 * ============================================================================ */

export const BurningEscapePodProp: React.FC<{
  frame: number;
  x: number;
  y: number;
  scale?: number;
  angleDeg?: number;
}> = ({ frame, x, y, scale = 1, angleDeg = 138 }) => {
  const uid = useId().replace(/:/g, "");
  const flicker = 0.8 + 0.2 * Math.sin(frame * 0.45);
  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${angleDeg}) scale(${scale.toFixed(3)})`}>
      <defs>
        <linearGradient id={`podFireOuter-${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#9A3412" stopOpacity={0} />
          <stop offset="45%" stopColor="#EA580C" stopOpacity={0.34 * flicker} />
          <stop offset="100%" stopColor="#F97316" stopOpacity={0.78 * flicker} />
        </linearGradient>
        <linearGradient id={`podFireMid-${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#EA580C" stopOpacity={0} />
          <stop offset="45%" stopColor="#FB923C" stopOpacity={0.62 * flicker} />
          <stop offset="100%" stopColor="#FDE047" stopOpacity={0.92 * flicker} />
        </linearGradient>
        <linearGradient id={`podIonCone-${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#0EA5E9" stopOpacity={0} />
          <stop offset="50%" stopColor="#38BDF8" stopOpacity={0.72 * flicker} />
          <stop offset="100%" stopColor="#E0F2FE" stopOpacity={0.95 * flicker} />
        </linearGradient>
        <filter id={`podPlumeGlow-${uid}`} x="-20%" y="-40%" width="140%" height="180%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
      </defs>

      {/* Tapered multi-layer plasma & fiery reentry cone (zero rectangular edge) */}
      <path
        d="M -470 0 Q -215 -48 -14 -34 L -14 34 Q -215 48 -470 0 Z"
        fill={`url(#podFireOuter-${uid})`}
        filter={`url(#podPlumeGlow-${uid})`}
      />
      <path
        d="M -360 0 Q -165 -32 -14 -24 L -14 24 Q -165 32 -360 0 Z"
        fill={`url(#podFireMid-${uid})`}
      />
      <path
        d="M -265 0 Q -120 -18 -12 -16 L -12 16 Q -120 18 -265 0 Z"
        fill={`url(#podIonCone-${uid})`}
      />
      <path d="M -175 0 L -8 -8 L -8 8 Z" fill="#F8FAFC" opacity={0.96 * flicker} />

      {/* Glowing embers & trailing plasma sparks */}
      {[
        { bx: -90, by: -30, r: 4.2, speed: 9, color: "#FDE047" },
        { bx: -145, by: 26, r: 3.6, speed: 11, color: "#FB923C" },
        { bx: -210, by: -18, r: 3.2, speed: 12, color: "#7DD3FC" },
        { bx: -265, by: 22, r: 2.8, speed: 10, color: "#FDBA74" },
        { bx: -120, by: 36, r: 3.5, speed: 8, color: "#F97316" },
        { bx: -315, by: -10, r: 2.4, speed: 13, color: "#FDE68A" },
      ].map((em, idx) => {
        const shift = (frame * em.speed + idx * 23) % 90;
        const ex = em.bx - shift;
        const ey = em.by + Math.sin(frame * 0.25 + idx) * 4;
        return (
          <g key={`pdeb-${idx}`} opacity={0.88 - shift / 120}>
            <circle cx={ex} cy={ey} r={em.r * 2.1} fill={em.color} opacity={0.28} />
            <circle cx={ex} cy={ey} r={em.r} fill={em.color} />
            <line x1={ex} y1={ey} x2={ex - 16} y2={ey} stroke={em.color} strokeWidth={em.r * 0.85} strokeLinecap="round" opacity={0.7} />
          </g>
        );
      })}

      {/* Armored crimson-and-silver reentry capsule */}
      <ShadowEdgePath
        d="M -46 -26 L 24 -22 Q 66 0 24 22 L -46 26 Q -56 0 -46 -26 Z"
        fill={IRONMAN_NOIR_PALETTE.hullCrimsonLit}
        baseWidth={4}
      />
      <path d="M -38 -20 L 22 -16 Q 48 -4 26 2 L -40 2 Z" fill={IRONMAN_NOIR_PALETTE.hullSilverLit} opacity={0.9} />
      {/* Scorched viewport & glowing blue arc thruster core */}
      <circle cx={26} cy={0} r={11} fill="#38BDF8" stroke={WARM_INK} strokeWidth={2.5} />
      <circle cx={26} cy={0} r={5} fill="#FFFFFF" />
      <path d="M -18 -14 L 8 -14 M -18 14 L 8 14" stroke={WARM_INK} strokeWidth={3} strokeLinecap="round" />
    </g>
  );
};

/* ============================================================================
 * 3. YOUNGER TONY STARK IN DUTCH-TILTED COCKPIT (BEAT 3 & BEAT 5B SPLIT)
 * ============================================================================ */

export interface YoungerTonyCockpitRigProps {
  frame: number;
  x?: number;
  y?: number;
  scale?: number;
  tiltDeg?: number;
  eyesOpenProgress?: number; // 0 = closed/waking, 1 = snapped open
  gazeX?: number;
  gazeY?: number;
  visorGlint?: boolean;
  showCockpitFrame?: boolean;
  blinkSeed?: number;
}

/**
 * Grounded Comic-Noir Younger Tony Stark strapped into a smoky ~3deg Dutch-tilted cockpit:
 * Sculpted grounded jawline & cheekbones, narrowed expressive eyes (zero cartoon O_O eyes),
 * classic Stark goatee, tousled dark hair with light soot smudges, dark crimson-and-charcoal
 * flight suit (#6E1D1B / #1E2025) with 5-point flight harness & silver metal latch clips,
 * lit by a glowing amber-gold cockpit display on the left + pulsing red/white warning beacons.
 */
export const YoungerTonyCockpitRig: React.FC<YoungerTonyCockpitRigProps> = ({
  frame,
  x = 540,
  y = 1040,
  scale = 1,
  tiltDeg = -3,
  eyesOpenProgress = 1,
  gazeX = 0,
  gazeY = 0,
  visorGlint = false,
  showCockpitFrame = true,
  blinkSeed = 29,
}) => {
  const uid = useId().replace(/:/g, "");
  const openAmt = clamp(eyesOpenProgress, 0, 1);
  const blinking = openAmt > 0.7 && isBlinking(frame, blinkSeed);
  const breath = Math.sin(frame * 0.08) * 4;
  const beaconPulse = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(frame * 0.22));
  const amberPulse = 0.75 + 0.25 * Math.sin(frame * 0.14);
  const gx = clamp(gazeX, -5, 5);
  const gy = clamp(gazeY, -4, 4);

  const leftBrow = buildWedgeBrowPath("left", openAmt > 0.6 ? "stern" : "worried", { cx: -42, cy: -52, width: 52, thickness: 11 });
  const rightBrow = buildWedgeBrowPath("right", openAmt > 0.6 ? "stern" : "worried", { cx: 42, cy: -52, width: 52, thickness: 11 });
  const mouth = buildCartoonMouthSpec(openAmt > 0.6 ? "stern" : "worried", { cx: 0, cy: 56, width: 52, talkOpen: 0 });

  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${tiltDeg.toFixed(2)}) scale(${scale.toFixed(4)})`}>
      <defs>
        <linearGradient id={`tonyFaceNoir-${uid}`} x1="0" y1="0.2" x2="1" y2="0.85">
          <stop offset="0%" stopColor={IRONMAN_NOIR_PALETTE.tonySkinKey} />
          <stop offset="52%" stopColor={IRONMAN_NOIR_PALETTE.tonySkinMid} />
          <stop offset="100%" stopColor={IRONMAN_NOIR_PALETTE.tonySkinShadow} />
        </linearGradient>
        <radialGradient id={`amberDisplayGlow-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={IRONMAN_NOIR_PALETTE.amberDisplay} stopOpacity={0.56 * amberPulse} />
          <stop offset="100%" stopColor={IRONMAN_NOIR_PALETTE.amberDisplay} stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`redBeacon-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#EF4444" stopOpacity={0.62 * beaconPulse} />
          <stop offset="100%" stopColor="#EF4444" stopOpacity={0} />
        </radialGradient>
        <clipPath id={`tonyFaceClip-${uid}`}>
          <path d="M -98 -124 C -104 -202 104 -202 98 -124 L 90 -30 Q 82 68 0 98 Q -82 68 -90 -30 Z" />
        </clipPath>
        <filter id={`tonySootSoft-${uid}`} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="5.2" />
        </filter>
        <filter id={`tonySootFine-${uid}`} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="2.4" />
        </filter>
      </defs>

      {showCockpitFrame ? (
        <g>
          {/* Cockpit bulkhead & pulsing red/white warning beacons behind seat */}
          <rect x={-480} y={-520} width={960} height={1160} fill="#0D0F14" />
          <circle cx={215} cy={-210} r={145} fill={`url(#redBeacon-${uid})`} />
          <circle cx={215} cy={-210} r={16} fill="#FCA5A5" opacity={beaconPulse} stroke={WARM_INK} strokeWidth={3} />
          <circle cx={-230} cy={-245} r={12} fill="#F8FAFC" opacity={0.3 + 0.55 * (1 - beaconPulse)} />

          {/* Armored flight seat backrest */}
          <ShadowEdgePath
            d="M -165 380 L -150 -140 Q -145 -225 -65 -235 L 65 -235 Q 145 -225 150 -140 L 165 380 Z"
            fill="#171A21"
            baseWidth={4.8}
          />
          <path d="M -115 -195 L 115 -195 L 125 320 L -125 320 Z" fill="#232833" stroke={WARM_INK} strokeWidth={3.2} />
        </g>
      ) : null}

      {/* Torso & Shoulders: Dark Crimson-and-Charcoal Flight Suit (#6E1D1B / #1E2025) */}
      <g transform={`translate(0, ${breath.toFixed(1)})`}>
        <ShadowEdgePath
          d="M -230 390 Q -205 155 -105 110 L 105 110 Q 205 155 230 390 Z"
          fill={IRONMAN_NOIR_PALETTE.flightSuitLit}
          baseWidth={5}
        />
        {/* Charcoal shoulder/chest armor panels */}
        <ShadowEdgePath
          d="M -206 390 L -155 135 L -64 114 L -48 390 Z"
          fill={IRONMAN_NOIR_PALETTE.flightCharcoal}
          baseWidth={3.8}
        />
        <ShadowEdgePath
          d="M 206 390 L 155 135 L 64 114 L 48 390 Z"
          fill={IRONMAN_NOIR_PALETTE.flightCharcoalDark}
          baseWidth={3.8}
        />
        {/* Padded collar ring */}
        <ShadowEdgePath
          d="M -86 106 Q 0 138 86 106 L 76 154 Q 0 184 -76 154 Z"
          fill="#252830"
          baseWidth={4}
        />

        {/* Heavy 5-Point Flight Harness & Silver Metal Latch Clips (#CBD4D9 / #6E7880) */}
        <ShadowEdgePath d="M -118 112 L -56 118 L -28 320 L -78 320 Z" fill={IRONMAN_NOIR_PALETTE.harnessWeb} baseWidth={3.6} />
        <ShadowEdgePath d="M 118 112 L 56 118 L 28 320 L 78 320 Z" fill={IRONMAN_NOIR_PALETTE.harnessWeb} baseWidth={3.6} />
        {/* Cross chest strap + center 5-point silver rotary buckle */}
        <ShadowEdgeRect x={-82} y={248} width={164} height={36} rx={6} fill="#181B22" baseWidth={3.2} />
        <ShadowEdgeEllipse cx={0} cy={266} rx={36} ry={34} fill={IRONMAN_NOIR_PALETTE.silverClip} baseWidth={4} />
        <circle cx={0} cy={266} r={18} fill={IRONMAN_NOIR_PALETTE.silverClipShadow} {...variableInkStyle(2.8)} />
        <line x1={-12} y1={266} x2={12} y2={266} stroke="#E2E8F0" strokeWidth={4} strokeLinecap="round" />
        {/* Shoulder silver latch clips */}
        {[-76, 76].map((lx, i) => (
          <g key={`slc-${i}`} transform={`translate(${lx}, 186)`}>
            <ShadowEdgeRect x={-22} y={-14} width={44} height={28} rx={4} fill={IRONMAN_NOIR_PALETTE.silverClip} baseWidth={3} />
            <rect x={-12} y={-6} width={24} height={12} rx={2} fill={IRONMAN_NOIR_PALETTE.silverClipShadow} />
          </g>
        ))}

        {/* Shaded Neck Bridge */}
        <ShadowEdgePath d="M -46 68 L 46 68 L 54 128 L -54 128 Z" fill={IRONMAN_NOIR_PALETTE.tonySkinMid} baseWidth={4} />

        {/* Grounded Sculpted Head */}
        <g>
          {/* Back temple & side-volume locks for fuller RDJ silhouette */}
          <ShadowEdgePath
            d="M -112 -118 C -124 -194 -76 -242 -10 -244 C 54 -246 122 -200 112 -116 L 106 -52 L 88 -50 L 88 -134 L -88 -134 L -88 -50 L -106 -52 Z"
            fill="#120E0D"
            baseWidth={3.8}
          />
          <ShadowEdgeEllipse cx={-98} cy={-16} rx={15} ry={28} fill={IRONMAN_NOIR_PALETTE.tonySkinKey} baseWidth={3.8} />
          <ShadowEdgeEllipse cx={98} cy={-16} rx={15} ry={28} fill={IRONMAN_NOIR_PALETTE.tonySkinShadow} baseWidth={3.8} />

          {/* Sculpted angular jawline & cheekbones */}
          <ShadowEdgePath
            d="M -98 -124 C -104 -202 104 -202 98 -124 L 90 -30 Q 82 68 0 98 Q -82 68 -90 -30 Z"
            fill={`url(#tonyFaceNoir-${uid})`}
            baseWidth={4.8}
          />

          <g clipPath={`url(#tonyFaceClip-${uid})`}>
            {/* Warm amber key light carving left cheekbone & brow */}
            <path
              d="M -102 -140 Q -48 -148 -28 -80 Q -62 -36 -38 14 Q -76 28 -44 98 L -110 98 Z"
              fill={IRONMAN_NOIR_PALETTE.tonySkinKey}
              opacity={0.68}
            />
            {/* Deep comic-noir right cheek shadow */}
            <path
              d="M 8 -180 Q 34 -105 16 -45 Q 42 -12 24 22 Q 46 58 20 105 L 110 105 L 110 -180 Z"
              fill={IRONMAN_NOIR_PALETTE.tonySkinShadow}
              opacity={0.68}
            />
            {/* Soft irregular multi-layered charcoal/ash crash soot smudges */}
            <g filter={`url(#tonySootSoft-${uid})`}>
              <path
                d="M -78 -102 Q -52 -118 -26 -96 Q -18 -76 -46 -72 Q -74 -70 -84 -88 Z"
                fill="#181414"
                opacity={0.34}
              />
              <path
                d="M -82 4 Q -58 -12 -32 6 Q -24 28 -48 34 Q -76 38 -86 18 Z"
                fill="#1C1717"
                opacity={0.32}
              />
              <path
                d="M 18 -16 Q 48 -32 70 -10 Q 74 14 48 18 Q 22 14 14 -2 Z"
                fill="#110E0E"
                opacity={0.36}
              />
            </g>
            <g filter={`url(#tonySootFine-${uid})`}>
              <path
                d="M -68 -94 C -54 -104 -38 -94 -28 -82 C -42 -78 -62 -82 -74 -86 Z"
                fill="#0E0B0B"
                opacity={0.28}
              />
              <path
                d="M -70 12 C -54 2 -40 16 -30 28 C -48 32 -66 26 -76 18 Z"
                fill="#0F0C0C"
                opacity={0.26}
              />
            </g>
          </g>

          {/* Fuller, Layered, Tousled Dark RDJ-Style Hair with Temple Volume & Sculpted Waves */}
          <ShadowEdgePath
            d="M -108 -96 C -122 -142 -116 -202 -78 -226 C -48 -244 2 -246 42 -232 C 88 -216 118 -174 110 -102 L 98 -38 L 88 -42 C 92 -76 92 -104 82 -128 C 66 -152 38 -154 14 -138 Q -4 -162 -30 -144 C -52 -156 -70 -148 -84 -126 C -92 -104 -92 -72 -88 -40 L -98 -38 Z"
            fill={IRONMAN_NOIR_PALETTE.tonyHairDark}
            baseWidth={4.2}
          />
          {/* Tousled brow forelock & temple feathering */}
          <path
            d="M -42 -154 Q -16 -130 12 -148 Q -4 -168 -36 -166 Z M 22 -150 Q 52 -128 74 -146 Q 54 -166 26 -162 Z"
            fill={IRONMAN_NOIR_PALETTE.tonyHairDark}
          />
          {/* Sculpted RDJ wave highlights & depth crevices */}
          <path
            d="M -86 -144 C -68 -196 -14 -226 42 -208 M -56 -178 C -14 -216 44 -218 84 -176 M -96 -114 C -84 -158 -48 -182 -10 -174 M 22 -172 C 56 -176 86 -152 96 -116"
            fill="none"
            stroke={IRONMAN_NOIR_PALETTE.tonyHairLit}
            strokeWidth={6}
            strokeLinecap="round"
          />
          <path
            d="M -72 -164 Q -18 -204 46 -184 M -28 -214 Q 24 -230 68 -196"
            fill="none"
            stroke="#543E35"
            strokeWidth={3.2}
            strokeLinecap="round"
            opacity={0.78}
          />
          <path
            d="M -78 -136 Q -38 -166 2 -148 M 14 -156 Q 54 -166 84 -132"
            fill="none"
            stroke="#0D0A09"
            strokeWidth={3.5}
            strokeLinecap="round"
            opacity={0.8}
          />

          {/* Narrowed Expressive Eyes (NO cartoon O_O circles) */}
          {[-42, 42].map((ex, idx) => (
            <g key={`te-${idx}`}>
              {blinking || openAmt < 0.2 ? (
                <path
                  d={`M ${ex - 22} -24 Q ${ex} -15 ${ex + 22} -24`}
                  fill="none"
                  stroke={WARM_INK}
                  strokeWidth={4.8}
                  strokeLinecap="round"
                />
              ) : (
                <g>
                  <path
                    d={`M ${ex - 24} -24 Q ${ex} ${(-24 - 13 * openAmt).toFixed(1)} ${ex + 24} -24 Q ${ex} ${(-24 + 11 * openAmt).toFixed(1)} ${ex - 24} -24 Z`}
                    fill="#F8FAFC"
                    stroke={WARM_INK}
                    strokeWidth={3.6}
                  />
                  <circle cx={ex + gx} cy={-24 + gy} r={7.2} fill="#3B2316" stroke={WARM_INK} strokeWidth={1.6} />
                  <circle cx={ex + gx} cy={-24 + gy} r={3.5} fill="#0F0B0A" />
                  <circle cx={ex + gx - 2.4} cy={-26.5 + gy} r={2} fill="#FFFFFF" />
                </g>
              )}
            </g>
          ))}
          <path d={leftBrow} fill={IRONMAN_NOIR_PALETTE.tonyHairDark} stroke={WARM_INK} strokeWidth={2.2} />
          <path d={rightBrow} fill={IRONMAN_NOIR_PALETTE.tonyHairDark} stroke={WARM_INK} strokeWidth={2.2} />

          {/* Sculpted nose bridge */}
          <path
            d="M -2 -20 L 8 18 L -4 25"
            fill="none"
            stroke={IRONMAN_NOIR_PALETTE.tonySkinShadow}
            strokeWidth={4.4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Classic Stark Goatee */}
          <path
            d="M -38 36 Q 0 26 38 36 L 34 48 Q 0 42 -34 48 Z"
            fill={IRONMAN_NOIR_PALETTE.tonyHairDark}
          />
          <path
            d="M -32 48 L -28 82 Q 0 100 28 82 L 32 48 L 20 50 L 18 76 Q 0 84 -18 76 L -20 50 Z"
            fill={IRONMAN_NOIR_PALETTE.tonyHairDark}
          />

          {/* Mouth */}
          <path d={mouth.d} fill={mouth.fill} stroke={WARM_INK} strokeWidth={3.6} strokeLinecap="round" />

          {/* Optional glowing cyan/amber cockpit visor reflection for Beat 5B climax split */}
          {visorGlint ? (
            <g opacity={0.44}>
              <path
                d="M -78 -38 L 78 -38 L 68 -8 L -68 -8 Z"
                fill="#38BDF8"
                stroke="#BAE6FD"
                strokeWidth={2}
              />
              <line x1={-56} y1={-32} x2={-24} y2={-14} stroke="#FFFFFF" strokeWidth={3} opacity={0.7} />
            </g>
          ) : null}
        </g>
      </g>

      {/* Left-side glowing Amber-Gold Cockpit Display casting warm rim light onto Tony */}
      {showCockpitFrame ? (
        <g>
          <circle cx={-265} cy={120} r={190} fill={`url(#amberDisplayGlow-${uid})`} />
          <g transform="translate(-265, 130) rotate(-14)">
            <ShadowEdgeRect x={-78} y={-52} width={156} height={104} rx={10} fill="#161C24" baseWidth={4} />
            <rect x={-66} y={-40} width={132} height={80} rx={6} fill="#451A03" stroke={IRONMAN_NOIR_PALETTE.amberDisplay} strokeWidth={2.5} />
            <path d="M -52 -16 L 18 -16 M -52 2 L 46 2 M -52 20 L -6 20" stroke={IRONMAN_NOIR_PALETTE.amberDisplayLit} strokeWidth={4} strokeLinecap="round" />
            <circle cx={38} cy={-16} r={9} fill={IRONMAN_NOIR_PALETTE.amberDisplay} />
          </g>
        </g>
      ) : null}
    </g>
  );
};

/* ============================================================================
 * 4. CURVED "STARK SOLUTIONS" HULL MACRO PROP (BEAT 4)
 * ============================================================================ */

export const StarkSolutionsHullProp: React.FC<{
  frame: number;
  x?: number;
  y?: number;
  scale?: number;
}> = ({ frame, x = 540, y = 960, scale = 1 }) => {
  const uid = useId().replace(/:/g, "");
  const glintShift = Math.sin(frame * 0.09) * 28;

  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${scale.toFixed(4)})`}>
      <defs>
        <linearGradient id={`hullSil-${uid}`} x1="0" y1="0" x2="0.85" y2="1">
          <stop offset="0%" stopColor="#FDE68A" stopOpacity={0.9} />
          <stop offset="22%" stopColor={IRONMAN_NOIR_PALETTE.hullSilverLit} />
          <stop offset="68%" stopColor={IRONMAN_NOIR_PALETTE.hullSilverMid} />
          <stop offset="100%" stopColor={IRONMAN_NOIR_PALETTE.hullSilverDark} />
        </linearGradient>
        <linearGradient id={`hullCrim-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={IRONMAN_NOIR_PALETTE.hullCrimsonLit} />
          <stop offset="100%" stopColor={IRONMAN_NOIR_PALETTE.hullCrimsonDark} />
        </linearGradient>
      </defs>

      {/* Curved deep crimson lower hull armor plating (#5A1614 / #2A0B0A) */}
      <ShadowEdgePath
        d="M -460 -40 Q 40 -260 480 -120 L 480 340 Q 0 380 -460 320 Z"
        fill={`url(#hullCrim-${uid})`}
        baseWidth={5.5}
      />

      {/* Curved brushed-silver upper metallic spacecraft hull (#B8C0C6 / #5C646B) */}
      <ShadowEdgePath
        d="M -460 -90 Q 40 -310 480 -160 L 460 135 Q 20 15 -460 155 Z"
        fill={`url(#hullSil-${uid})`}
        baseWidth={5.2}
      />

      {/* Warm golden-sky reflection streak sweeping across top curve */}
      <path
        d={`M ${(-340 + glintShift).toFixed(1)} -138 Q ${(60 + glintShift).toFixed(1)} -272 ${(380 + glintShift).toFixed(1)} -170`}
        fill="none"
        stroke="#FEF3C7"
        strokeWidth={14}
        strokeLinecap="round"
        opacity={0.55}
      />

      {/* Horizontal panel seam strictly BELOW the lettering & stencil bracket */}
      <path d="M -410 86 Q 20 -4 430 70" fill="none" stroke={WARM_INK} strokeWidth={3.5} opacity={0.62} />
      {[-320, -180, -40, 100, 240].map((rx, idx) => (
        <circle key={`rv-${idx}`} cx={rx} cy={-142 + Math.abs(rx) * 0.14} r={4.2} fill="#334155" stroke={WARM_INK} strokeWidth={1.6} />
      ))}

      {/* Angled single-line military stencil "STARK SOLUTIONS" inside technical bracket */}
      <g transform="translate(-8, -72) rotate(-7)">
        <rect
          x={-308}
          y={-44}
          width={616}
          height={88}
          rx={6}
          fill="rgba(184, 192, 198, 0.2)"
          stroke="#18181B"
          strokeWidth={5.2}
          strokeDasharray="136 16 290 16"
        />
        <rect
          x={-296}
          y={-34}
          width={592}
          height={68}
          fill="none"
          stroke="#27272A"
          strokeWidth={2}
        />
        <text
          x={0}
          y={14}
          textAnchor="middle"
          fontFamily="ArchivoBlack, Impact, sans-serif"
          fontSize={40}
          fontWeight={900}
          letterSpacing={4}
          fill="#141418"
          opacity={0.92}
        >
          STARK SOLUTIONS
        </text>
      </g>
    </g>
  );
};

/* ============================================================================
 * 5. BRAINWASHED REED RICHARDS KNEELING RIG (BEAT 5A)
 * ============================================================================ */

export const BrainwashedReedRig: React.FC<{
  frame: number;
  x?: number;
  y?: number;
  scale?: number;
}> = ({ frame, x = 310, y = 1215, scale = 1 }) => {
  const uid = useId().replace(/:/g, "");
  const breath = Math.sin(frame * 0.065) * 0.012;
  const eyePulse = 0.72 + 0.28 * Math.sin(frame * 0.16);

  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${scale.toFixed(4)})`}>
      <defs>
        <radialGradient id={`reedEyeAura-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={DOOMSDAY_PALETTE.doomEyeGreen} stopOpacity={0.58 * eyePulse} />
          <stop offset="100%" stopColor={DOOMSDAY_PALETTE.doomEyeGreen} stopOpacity={0} />
        </radialGradient>
      </defs>

      <ellipse cx={0} cy={46} rx={108} ry={16} fill="rgba(8, 10, 20, 0.56)" />

      {/* Submissive kneeling armored FF legs folded cleanly above caption zone */}
      <ShadowEdgePath d="M -52 12 L -14 12 L -84 44 L -32 46 Z" fill="#0B1424" baseWidth={3.6} />
      <ShadowEdgePath d="M -46 8 L 0 8 L -18 46 L -74 44 Z" fill={IRONMAN_NOIR_PALETTE.reedBlueDark} baseWidth={4} />
      <ShadowEdgePath d="M 4 8 L 48 8 L 76 44 L 18 46 Z" fill={IRONMAN_NOIR_PALETTE.reedBlueDark} baseWidth={4} />
      {/* Armored knee pads */}
      <ShadowEdgeEllipse cx={-48} cy={38} rx={20} ry={12} fill="#1E293B" baseWidth={3} />
      <ShadowEdgeEllipse cx={48} cy={38} rx={20} ry={12} fill="#162030" baseWidth={3} />

      <g transform={`translate(0, 4) scale(${(1 + breath).toFixed(4)}) translate(0, -4)`}>
        {/* Broad-shouldered kneeling armored blue Fantastic Four torso */}
        <ShadowEdgePath
          d="M -78 -86 Q 0 -106 78 -86 L 62 -16 L 44 18 L -44 18 L -62 -16 Z"
          fill={IRONMAN_NOIR_PALETTE.reedBlueLit}
          baseWidth={4.4}
        />
        {/* Armored cel shadow & subtle FF suit panel seams */}
        <path d="M 6 -96 L 74 -84 L 58 -16 L 42 16 L 6 16 Z" fill={IRONMAN_NOIR_PALETTE.reedBlueDark} opacity={0.78} />
        <path d="M -58 -68 L -34 -18 M 58 -68 L 34 -18 M -42 4 L 42 4" fill="none" stroke="#0F172A" strokeWidth={3} strokeLinecap="round" />
        <path d="M -56 -68 L -34 -20 M 56 -68 L 34 -20" fill="none" stroke="#60A5FA" strokeWidth={1.6} opacity={0.4} strokeLinecap="round" />

        {/* Armored padded shoulder pauldrons */}
        <ShadowEdgePath d="M -82 -82 Q -68 -102 -46 -92 L -52 -64 L -78 -62 Z" fill="#1D3A5F" baseWidth={3.4} />
        <ShadowEdgePath d="M 82 -82 Q 68 -102 46 -92 L 52 -64 L 78 -62 Z" fill="#132844" baseWidth={3.4} />

        {/* Dark navy FF armored collar & belt */}
        <ShadowEdgePath d="M -36 -94 Q 0 -72 36 -94 L 26 -72 Q 0 -54 -26 -72 Z" fill="#0F172A" baseWidth={3.2} />
        <ShadowEdgeRect x={-44} y={6} width={88} height={14} rx={4} fill="#0F172A" baseWidth={3} />
        <rect x={-10} y={7} width={20} height={12} rx={2} fill="#475569" stroke={WARM_INK} strokeWidth={1.8} />

        {/* Subdued FF chest crest */}
        <circle cx={0} cy={-44} r={15} fill="#1E293B" stroke={WARM_INK} strokeWidth={2.6} />
        <text x={0} y={-39} textAnchor="middle" fontFamily="ArchivoBlack, sans-serif" fontSize={15} fill="#94A3B8">4</text>

        {/* Left & right bent arms + forearms angling inward to clasped/resting hands */}
        <g>
          {/* Left arm */}
          <path d="M -72 -70 L -82 -14 L -26 24" fill="none" stroke={WARM_INK} strokeWidth={25} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M -72 -70 L -82 -14 L -26 24" fill="none" stroke={IRONMAN_NOIR_PALETTE.reedBlueLit} strokeWidth={17} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M -82 -14 L -26 24" fill="none" stroke="#1E3A5F" strokeWidth={16} strokeLinecap="round" />
          {/* Right arm */}
          <path d="M 72 -70 L 82 -14 L 26 24" fill="none" stroke={WARM_INK} strokeWidth={25} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 72 -70 L 82 -14 L 26 24" fill="none" stroke={IRONMAN_NOIR_PALETTE.reedBlueDark} strokeWidth={17} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 82 -14 L 26 24" fill="none" stroke="#102036" strokeWidth={16} strokeLinecap="round" />
          {/* Gauntlet cuff seams */}
          <line x1={-56} y1={-4} x2={-44} y2={12} stroke="#0F172A" strokeWidth={4} strokeLinecap="round" />
          <line x1={56} y1={-4} x2={44} y2={12} stroke="#0F172A" strokeWidth={4} strokeLinecap="round" />
          {/* Clasped gloved hands resting submissively across lap */}
          <ShadowEdgeEllipse cx={-12} cy={26} rx={17} ry={11} fill="#1E293B" baseWidth={3} />
          <ShadowEdgeEllipse cx={12} cy={26} rx={17} ry={11} fill="#0F172A" baseWidth={3} />
          <path d="M -6 21 L -2 31 M 2 21 L 6 31" stroke="#475569" strokeWidth={2.2} strokeLinecap="round" />
        </g>

        {/* Bowed neck & sculpted Reed face */}
        <ShadowEdgePath d="M -18 -114 L 18 -114 L 22 -86 L -22 -86 Z" fill={IRONMAN_NOIR_PALETTE.reedSkinShadow} baseWidth={3.2} />
        <g transform="rotate(14, 0, -98)">
          <ShadowEdgeEllipse cx={-38} cy={-152} rx={6} ry={11} fill={IRONMAN_NOIR_PALETTE.reedSkin} baseWidth={2.6} />
          <ShadowEdgeEllipse cx={38} cy={-152} rx={6} ry={11} fill={IRONMAN_NOIR_PALETTE.reedSkinShadow} baseWidth={2.6} />
          <ShadowEdgePath
            d="M -37 -168 C -39 -210 39 -210 37 -168 L 33 -130 Q 22 -106 0 -104 Q -22 -106 -33 -130 Z"
            fill={IRONMAN_NOIR_PALETTE.reedSkin}
            baseWidth={3.8}
          />
          <path d="M 4 -194 Q 20 -150 8 -106 L 33 -130 L 37 -168 Z" fill={IRONMAN_NOIR_PALETTE.reedSkinShadow} opacity={0.72} />
          {/* Sculpted cheekbones & nose */}
          <path d="M -1 -158 L 4 -135 L -3 -131" fill="none" stroke={IRONMAN_NOIR_PALETTE.reedSkinShadow} strokeWidth={2.8} strokeLinecap="round" />
          <path d="M -12 -119 Q 0 -117 12 -119" fill="none" stroke={WARM_INK} strokeWidth={2.8} strokeLinecap="round" />
          {/* Silver-streaked temples (#94A3B8) + dark hair */}
          <ShadowEdgePath
            d="M -39 -170 C -43 -218 43 -218 39 -170 C 20 -186 -18 -186 -39 -170 Z"
            fill="#1D191B"
            baseWidth={3.4}
          />
          <path d="M -39 -168 L -31 -144 M 39 -168 L 31 -144" stroke={IRONMAN_NOIR_PALETTE.reedTemple} strokeWidth={6} strokeLinecap="round" />
          {/* Subtle emerald mind-control eye glow */}
          {[-14, 14].map((ex, i) => (
            <g key={`reye-${i}`}>
              <circle cx={ex} cy={-158} r={14} fill={`url(#reedEyeAura-${uid})`} />
              <ellipse cx={ex} cy={-158} rx={8.5} ry={4.2} fill="#07190E" stroke={WARM_INK} strokeWidth={2} />
              <circle cx={ex} cy={-158} r={3.6} fill={DOOMSDAY_PALETTE.doomEyeGreen} opacity={eyePulse} />
              <circle cx={ex} cy={-158} r={1.6} fill="#DCFCE7" opacity={eyePulse} />
            </g>
          ))}
        </g>
      </g>
    </g>
  );
};

/* ============================================================================
 * 6. TRANSIENT "DOOMSDAY SPOILER ALERT" STAMP (BEAT 1 FRAMES 0..55 ONLY)
 * ============================================================================ */

export const DoomsdaySpoilerStamp: React.FC<{
  frame: number;
  popScale: number;
}> = ({ frame, popScale }) => {
  if (frame > 55) return null;
  const fadeOut = interpolate(frame, [45, 55], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const rimPulse = 0.72 + 0.28 * Math.sin(frame * 0.35);

  return (
    <g transform={`translate(540, 320) rotate(-3.2) scale(${popScale.toFixed(4)})`} opacity={fadeOut}>
      <rect
        x={-370}
        y={-50}
        width={740}
        height={100}
        rx={14}
        fill="#0B090D"
        stroke="#EF4444"
        strokeWidth={6}
      />
      <rect
        x={-354}
        y={-38}
        width={708}
        height={76}
        rx={9}
        fill="#7F1D1D"
        opacity={0.42 * rimPulse}
      />
      <text
        x={0}
        y={11}
        textAnchor="middle"
        fontFamily="ArchivoBlack, Impact, sans-serif"
        fontSize={32}
        fontWeight={900}
        letterSpacing={2.8}
        fill="#FFFFFF"
        stroke="#0B090D"
        strokeWidth={4}
        style={{ paintOrder: "stroke fill" }}
      >
        DOOMSDAY SPOILER ALERT
      </text>
    </g>
  );
};

/* ============================================================================
 * 7. WAIST-UP 3/4 HERO STEVE ROGERS WITH CRACKED ARCING MJOLNIR (BEAT 6B)
 * ============================================================================ */

export const SteveRogersMjolnirHeroRig: React.FC<{
  frame: number;
  x?: number;
  y?: number;
  scale?: number;
}> = ({ frame, x = 470, y = 1190, scale = 1.38 }) => {
  const uid = useId().replace(/:/g, "");
  const blinking = isBlinking(frame, 53);
  const breath = Math.sin(frame * 0.075 + 0.8) * 0.014;
  const arcPulse = 0.65 + 0.35 * Math.sin(frame * 0.38);
  const crackGlow = 0.48 + 0.52 * Math.sin(frame * 0.24);

  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(-2.2) scale(${scale.toFixed(4)})`}>
      <defs>
        <radialGradient id={`mjolnirArcAura-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#38BDF8" stopOpacity={0.55 * arcPulse} />
          <stop offset="65%" stopColor="#0284C7" stopOpacity={0.18 * arcPulse} />
          <stop offset="100%" stopColor="#0284C7" stopOpacity={0} />
        </radialGradient>
      </defs>

      <g transform={`translate(0, 8) scale(${(1 + breath).toFixed(4)}) translate(0, -8)`}>
        {/* Left arm angled down-back in 3/4 stance */}
        <path d="M -68 -108 L -88 -26 L -74 34" fill="none" stroke={WARM_INK} strokeWidth={28} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M -68 -108 L -88 -26" fill="none" stroke={DOOMSDAY_PALETTE.steveTeeLit} strokeWidth={20} strokeLinecap="round" />
        <path d="M -88 -26 L -74 34" fill="none" stroke={DOOMSDAY_PALETTE.thorSkin} strokeWidth={18} strokeLinecap="round" />

        {/* Broad 3/4 waist-up torso: Matte charcoal crewneck T-shirt & belt */}
        <ShadowEdgeRect x={-52} y={8} width={104} height={24} rx={5} fill="#141518" baseWidth={3.6} />
        <rect x={-12} y={11} width={24} height={18} rx={3} fill="#8A929A" {...variableInkStyle(2.2)} />
        <ShadowEdgePath
          d="M -76 -116 Q 0 -132 76 -116 L 54 12 L -54 12 Z"
          fill={DOOMSDAY_PALETTE.steveTeeLit}
          baseWidth={4.6}
        />
        <path d="M 8 -120 L 70 -112 L 50 10 L 8 10 Z" fill={DOOMSDAY_PALETTE.steveTeeShadow} opacity={0.78} />
        <path d="M -28 -120 Q 0 -96 28 -120" fill="none" stroke={WARM_INK} strokeWidth={6.5} strokeLinecap="round" />

        {/* Shaded leaner neck */}
        <ShadowEdgePath d="M -20 -150 L 20 -150 L 25 -114 L -25 -114 Z" fill={DOOMSDAY_PALETTE.thorSkinShade} baseWidth={3.6} />

        {/* 3/4 Hero Head: Swept-back medium brown hair + full trimmed beard */}
        <g transform={`rotate(${(Math.sin(frame * 0.045) * 1.4).toFixed(2)}, 0, -134)`}>
          <ShadowEdgePath
            d="M -52 -224 C -56 -180 -54 -146 -44 -124 L 44 -124 C 54 -146 56 -180 52 -224 Z"
            fill={DOOMSDAY_PALETTE.steveHair}
            baseWidth={3.8}
          />
          <ShadowEdgeEllipse cx={-46} cy={-200} rx={8} ry={13} fill={DOOMSDAY_PALETTE.thorSkin} baseWidth={3} />
          <ShadowEdgeEllipse cx={46} cy={-200} rx={8} ry={13} fill={DOOMSDAY_PALETTE.thorSkinShade} baseWidth={3} />
          <ShadowEdgePath
            d="M -42 -214 C -44 -264 44 -264 42 -214 C 40 -166 23 -142 0 -140 C -23 -142 -40 -166 -42 -214 Z"
            fill={DOOMSDAY_PALETTE.thorSkin}
            baseWidth={4.4}
          />
          {/* Full trimmed beard */}
          <ShadowEdgePath
            d="M -38 -186 C -35 -154 -18 -136 0 -136 C 18 -136 35 -154 38 -186 Q 19 -178 0 -180 Q -19 -178 -38 -186 Z"
            fill={DOOMSDAY_PALETTE.steveBeard}
            baseWidth={3.6}
          />
          {/* Swept-back medium brown hair */}
          <ShadowEdgePath
            d="M -46 -212 C -50 -276 50 -276 46 -212 C 28 -236 8 -240 -14 -234 C -30 -240 -42 -230 -46 -212 Z"
            fill={DOOMSDAY_PALETTE.steveHair}
            baseWidth={4}
          />
          <path d="M -30 -250 Q 0 -264 30 -246" fill="none" stroke={DOOMSDAY_PALETTE.steveHairLit} strokeWidth={5} strokeLinecap="round" />

          {/* Focused stern eyes + brows */}
          {[-15, 16].map((ex, i) =>
            blinking ? (
              <line key={`sh-eye-${i}`} x1={ex - 8} y1={-204} x2={ex + 8} y2={-204} stroke={WARM_INK} strokeWidth={3.2} strokeLinecap="round" />
            ) : (
              <g key={`sh-eye-${i}`}>
                <path
                  d={`M ${ex - 10.5} -204 Q ${ex} -212 ${ex + 10.5} -204 Q ${ex} -196 ${ex - 10.5} -204 Z`}
                  fill="#FFFDF8"
                  stroke={WARM_INK}
                  strokeWidth={2.4}
                />
                <circle cx={ex + 1} cy={-204} r={4.2} fill="#386FA4" />
                <circle cx={ex + 1} cy={-204} r={2} fill="#0F172A" />
                <circle cx={ex - 0.6} cy={-205.5} r={1.2} fill="#FFFFFF" />
              </g>
            )
          )}
          <path
            d={buildWedgeBrowPath("left", "stern", { cx: -15, cy: -217, width: 23, thickness: 6 })}
            fill={DOOMSDAY_PALETTE.steveHair}
            stroke={WARM_INK}
            strokeWidth={1.6}
          />
          <path
            d={buildWedgeBrowPath("right", "stern", { cx: 16, cy: -217, width: 23, thickness: 6 })}
            fill={DOOMSDAY_PALETTE.steveHair}
            stroke={WARM_INK}
            strokeWidth={1.6}
          />
          <path d="M 1 -202 L 4 -184 L -2 -181" fill="none" stroke={DOOMSDAY_PALETTE.thorSkinShade} strokeWidth={2.8} strokeLinecap="round" />
          <path d="M -12 -166 Q 0 -169 13 -165" fill="none" stroke={WARM_INK} strokeWidth={3.2} strokeLinecap="round" />
        </g>

        {/* Right arm raised gripping clearly visible spiderweb-cracked, faint blue-arcing Mjolnir at chest/shoulder height */}
        <g>
          <path d="M 68 -108 L 106 -52 L 136 -112" fill="none" stroke={WARM_INK} strokeWidth={30} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 68 -108 L 106 -52" fill="none" stroke={DOOMSDAY_PALETTE.steveTeeLit} strokeWidth={21} strokeLinecap="round" />
          <path d="M 106 -52 L 136 -112" fill="none" stroke={DOOMSDAY_PALETTE.thorSkin} strokeWidth={19} strokeLinecap="round" />
          <path d="M 106 -52 L 136 -112" fill="none" stroke={DOOMSDAY_PALETTE.thorSkinShade} strokeWidth={7} strokeLinecap="round" opacity={0.45} />

          {/* Raised spiderweb-cracked Mjolnir near shoulder/chest height */}
          <g transform="translate(152, -162) rotate(-22)">
            <circle cx={0} cy={-16} r={92} fill={`url(#mjolnirArcAura-${uid})`} />
            {/* Leather handle + wrist strap */}
            <path d="M -3 68 Q 14 82 6 58" fill="none" stroke="#4A2D18" strokeWidth={4} strokeLinecap="round" />
            <ShadowEdgeRect x={-7} y={14} width={14} height={64} rx={4} fill="#54341C" baseWidth={3.2} />
            {/* Large Uru head (#7A8085) */}
            <ShadowEdgeRect x={-46} y={-40} width={92} height={56} rx={7} fill={DOOMSDAY_PALETTE.mjolnirUru} baseWidth={4.2} />
            <rect x={-42} y={-36} width={84} height={16} rx={4} fill={DOOMSDAY_PALETTE.mjolnirUruLit} opacity={0.62} />
            {/* Glowing blue energy inside spiderweb fractures */}
            <path
              d="M -28 -36 L -6 -16 L 20 -28 M -6 -16 L -14 12 M -6 -16 L 28 8 M -38 -4 L -16 -12 M 12 -24 L 34 -12"
              fill="none"
              stroke="#38BDF8"
              strokeWidth={4.2}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={0.78 * crackGlow}
            />
            <path
              d="M -28 -36 L -6 -16 L 20 -28 M -6 -16 L -14 12 M -6 -16 L 28 8 M -38 -4 L -16 -12 M 12 -24 L 34 -12"
              fill="none"
              stroke={DOOMSDAY_PALETTE.mjolnirCrack}
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Faint blue arcing lightning tendrils around Mjolnir */}
            <path
              d="M -50 -24 L -64 -38 L -56 -52 M 46 -26 L 64 -42 L 58 -58 M 10 -44 L 22 -64 L 6 -74"
              fill="none"
              stroke="#7DD3FC"
              strokeWidth={2.8}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={arcPulse}
            />
          </g>

          {/* Gripping hand wrapped over handle */}
          <ShadowEdgeEllipse cx={138} cy={-112} rx={15} ry={13} fill={DOOMSDAY_PALETTE.thorSkin} baseWidth={3.4} />
          <path d="M 129 -117 L 146 -115 M 128 -110 L 145 -108" stroke={WARM_INK} strokeWidth={2.2} strokeLinecap="round" />
        </g>
      </g>
    </g>
  );
};
