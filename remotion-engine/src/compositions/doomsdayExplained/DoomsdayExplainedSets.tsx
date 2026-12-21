import React, { useId } from "react";
import { NOIR_INK_CONTOUR } from "../../explainer25d/puppets/noirMotionV2";
import { NoirPlasmaCannonProp } from "../../explainer25d/puppets/NoirMotionDirector";
import { NoirPlanetEarth } from "../../explainer25d/puppets/NoirPlanetEarth";
import type { DoomsdaySetId } from "./timelineData";

function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, "");
}

/* ============================================================================
 * 1. DETAILED METALLIC ESCAPE POD (PANEL SEAMS, SCORCH TILES, PLASMA DEBRIS)
 * ============================================================================ */

export const DetailedEscapePodProp: React.FC<{
  frame: number;
  x: number;
  y: number;
  scale?: number;
  angleDeg?: number;
}> = ({ frame, x, y, scale = 1, angleDeg = 148 }) => {
  const uid = sanitizeId(useId());
  const flicker = 0.8 + 0.2 * Math.sin(frame * 0.45);
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${angleDeg}) scale(${scale.toFixed(3)})`}>
      <defs>
        <linearGradient id={`ep-plume-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#9A3412" stopOpacity={0} />
          <stop offset="40%" stopColor="#EA580C" stopOpacity={0.38 * flicker} />
          <stop offset="82%" stopColor="#FDBA74" stopOpacity={0.85 * flicker} />
          <stop offset="100%" stopColor="#FFF7ED" stopOpacity={0.95 * flicker} />
        </linearGradient>
        <linearGradient id={`ep-ion-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#0284C7" stopOpacity={0} />
          <stop offset="55%" stopColor="#38E8FF" stopOpacity={0.78 * flicker} />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity={0.98 * flicker} />
        </linearGradient>
        <linearGradient id={`ep-hull-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#DCE4EA" />
          <stop offset="38%" stopColor="#8A96A0" />
          <stop offset="68%" stopColor="#6E1D1B" />
          <stop offset="100%" stopColor="#260A09" />
        </linearGradient>
      </defs>

      {/* Multi-layer fiery reentry plasma bow shock & roaring exhaust plume */}
      <path d="M -560 0 Q -250 -86 -48 -58 L -48 58 Q -250 86 -560 0 Z" fill={`url(#ep-plume-${uid})`} />
      <path d="M -390 0 Q -180 -48 -38 -36 L -38 36 Q -180 48 -390 0 Z" fill={`url(#ep-ion-${uid})`} />
      <path d="M -230 0 L -24 -14 L -24 14 Z" fill="#FFFFFF" opacity={0.92 * flicker} />

      {/* Trailing molten plasma sparks & sheared heat-tile debris */}
      {Array.from({ length: 14 }).map((_, i) => {
        const shift = (frame * (8 + (i % 4) * 3) + i * 31) % 240;
        const sx = -76 - shift;
        const sy = Math.sin(i * 1.9 + frame * 0.14) * (18 + (i % 4) * 14);
        const r = 2 + (i % 3) * 1.8;
        return (
          <g key={i} opacity={Math.max(0, 0.9 - shift / 260)}>
            <line x1={sx} y1={sy} x2={sx - 28} y2={sy} stroke={i % 3 === 0 ? "#38E8FF" : "#FDE047"} strokeWidth={r} strokeLinecap="round" />
            <circle cx={sx} cy={sy} r={r * 0.9} fill="#FFFFFF" />
          </g>
        );
      })}

      {/* Sculpted armored reentry capsule silhouette + stabilizer fins */}
      <polygon points="-78,-36 -112,-66 -36,-54" fill="#334155" stroke={NOIR_INK_CONTOUR} strokeWidth={4} />
      <polygon points="-78,36 -112,66 -36,54" fill="#1E293B" stroke={NOIR_INK_CONTOUR} strokeWidth={4} />
      <path d="M -88 -42 L 26 -38 Q 108 0 26 38 L -88 42 Q -104 0 -88 -42 Z" fill={`url(#ep-hull-${uid})`} stroke={NOIR_INK_CONTOUR} strokeWidth={5.5} strokeLinejoin="round" />
      {/* Scorched hexagonal heat-shield tiles across leading nose */}
      <path d="M 16 -36 L 16 36 M -20 -38 L -20 38 M -56 -40 L -56 40 M -84 -14 L 58 -14 M -84 14 L 58 14" stroke={NOIR_INK_CONTOUR} strokeWidth={2.8} opacity={0.72} />
      <path d="M 24 -28 L 76 0 L 24 28" fill="none" stroke="#FDBA74" strokeWidth={5} strokeLinecap="round" opacity={0.7 * flicker} />
      {/* Thruster nozzle vents */}
      <rect x={-106} y={-24} width={22} height={18} rx={4} fill="#0F172A" stroke="#38E8FF" strokeWidth={2.5} />
      <rect x={-106} y={6} width={22} height={18} rx={4} fill="#0F172A" stroke="#38E8FF" strokeWidth={2.5} />
      {/* Glowing armored viewport */}
      <ellipse cx={36} cy={0} rx={17} ry={12} fill="#082F49" stroke={NOIR_INK_CONTOUR} strokeWidth={3.5} />
      <ellipse cx={36} cy={0} rx={12} ry={8} fill="#38E8FF" />
      <ellipse cx={32} cy={-2} rx={4} ry={2.5} fill="#FFFFFF" />
      {/* Rivets along panel seam */}
      {[-72, -38, -4].map((rx) => (
        <circle key={rx} cx={rx} cy={-28} r={2.8} fill="#1E293B" />
      ))}
    </g>
  );
};

/* ============================================================================
 * 2. JAGGED BURIED "STARK SOLUTIONS" CRASHED HULL (NOT A FLAT RECTANGLE!)
 * ============================================================================ */

export const DetailedStarkCrashHullProp: React.FC<{
  frame: number;
  x?: number;
  y?: number;
  scale?: number;
}> = ({ frame, x = 960, y = 590, scale = 1 }) => {
  const uid = sanitizeId(useId());
  const pulse = 0.72 + 0.28 * Math.sin(frame * 0.2);
  const glint = Math.sin(frame * 0.08) * 32;
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${scale.toFixed(3)})`}>
      <defs>
        <linearGradient id={`sh-sil-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#E2E8F0" />
          <stop offset="32%" stopColor="#8F9BA4" />
          <stop offset="68%" stopColor="#525D66" />
          <stop offset="100%" stopColor="#262C33" />
        </linearGradient>
        <linearGradient id={`sh-crim-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#7F1D1D" />
          <stop offset="55%" stopColor="#450A0A" />
          <stop offset="100%" stopColor="#1A0505" />
        </linearGradient>
      </defs>

      {/* Deep blasted scorched crater rim & skid trench behind hull */}
      <path d="M -780 280 L -600 130 L -360 190 L 420 170 L 660 100 L 790 290 L 790 460 L -780 460 Z" fill="#181214" stroke={NOIR_INK_CONTOUR} strokeWidth={5.5} />
      <path d="M -520 260 Q 0 190 540 250" fill="none" stroke="#EA580C" strokeWidth={12} opacity={0.55 * pulse} />

      {/* Jagged torn angled crimson & brushed-silver fuselage buried at -7 deg */}
      <g transform="rotate(-7)">
        {/* Lower torn crimson armor hull */}
        <path
          d="M -520 -18 L -320 -180 L 440 -140 L 540 16 L 460 196 L 120 240 L -480 200 L -560 92 Z"
          fill={`url(#sh-crim-${uid})`}
          stroke={NOIR_INK_CONTOUR}
          strokeWidth={6}
          strokeLinejoin="round"
        />
        {/* Upper brushed silver curved plate with jagged sheared tear on right */}
        <path
          d="M -490 -44 Q 0 -248 480 -132 L 504 -26 L 430 42 L 456 96 L -488 128 Z"
          fill={`url(#sh-sil-${uid})`}
          stroke={NOIR_INK_CONTOUR}
          strokeWidth={5.8}
          strokeLinejoin="round"
        />
        {/* Heavy panel seams, soot scorch streaks & dying orange reactor cracks */}
        <path d="M -440 78 Q 0 -10 424 38" fill="none" stroke={NOIR_INK_CONTOUR} strokeWidth={4.5} opacity={0.75} />
        <path d="M -290 -164 L -260 104 M 268 -148 L 244 82" fill="none" stroke={NOIR_INK_CONTOUR} strokeWidth={4} opacity={0.62} />
        {/* Scorched dark blast streaks across plate */}
        <path d="M -460 -36 L -280 24 M -440 -12 L -210 56 M 320 -116 L 460 -20 M 290 -88 L 430 22" stroke="#181214" strokeWidth={18} strokeLinecap="round" opacity={0.34} />
        {/* Specular sky glint across upper curvature */}
        <path d={`M ${(-320 + glint).toFixed(1)} -134 Q ${(40 + glint).toFixed(1)} -224 ${(350 + glint).toFixed(1)} -144`} fill="none" stroke="#BAE6FD" strokeWidth={10} strokeLinecap="round" opacity={0.48} />
        {/* Dying orange breach glow from torn right seam */}
        <path d="M 432 22 L 496 -12 L 456 92" fill="#EA580C" opacity={0.65 * pulse} />
        <path d="M 442 26 L 478 8 L 456 76" fill="#FDE047" opacity={0.75 * pulse} />
        {/* Sheared metallic rivets */}
        {[-380, -240, -100, 40, 180, 320].map((rx) => (
          <circle key={rx} cx={rx} cy={-130 + Math.abs(rx) * 0.14} r={4.5} fill="#1E293B" stroke="#E2E8F0" strokeWidth={1.5} />
        ))}
        {/* Weathered single-line military stencil "STARK SOLUTIONS" curved cleanly inside bracket */}
        <g transform="translate(-14 -48)">
          <rect x={-310} y={-48} width={620} height={96} rx={6} fill="rgba(24,28,34,0.18)" stroke="#14161A" strokeWidth={5.5} strokeDasharray="148 16 280 16" />
          <text x={0} y={16} textAnchor="middle" fontFamily="Impact, 'Arial Black', sans-serif" fontSize={54} letterSpacing={5} fill="#121418" opacity={0.9}>
            STARK SOLUTIONS
          </text>
        </g>
      </g>

      {/* Foreground blasted basalt boulders & dirt mounds burying lower edge */}
      <path d="M -720 390 L -580 182 L -410 212 L -280 156 L -120 228 L 80 176 L 260 224 L 440 162 L 620 202 L 760 390 Z" fill="#0B090C" stroke={NOIR_INK_CONTOUR} strokeWidth={5} />
      <path d="M -580 182 L -410 212 L -280 156 M 80 176 L 260 224 L 440 162" fill="none" stroke="#38E8FF" strokeWidth={3.5} opacity={0.5} />
      {/* Drifting crash sparks */}
      {Array.from({ length: 12 }).map((_, i) => {
        const sx = ((i * 131 + 120) % 1100) - 550;
        const sy = 180 - ((frame * 2.8 + i * 47) % 340);
        return <circle key={i} cx={sx} cy={sy} r={3 + (i % 3) * 1.6} fill={i % 2 === 0 ? "#FDE047" : "#FB923C"} opacity={0.85} />;
      })}
    </g>
  );
};

/* ============================================================================
 * 3. MULTI-PLANE (0.45x / 0.75x / 1.30x) BESPOKE SET ENVIRONMENTS
 * ============================================================================ */

export interface SetLayers {
  bgColor: string;
  farLayer: React.ReactNode;
  midLayer: React.ReactNode;
  foregroundLayer: React.ReactNode;
}

export interface SetLayerOptions {
  hideBgPlanets?: boolean;
  hideBgCannon?: boolean;
}

export const useDoomsdaySetLayers = (
  setId: DoomsdaySetId,
  frame: number,
  options?: SetLayerOptions,
): SetLayers => {
  const uid = sanitizeId(useId());
  const pulse = 0.76 + 0.24 * Math.sin(frame * 0.085);
  const hideBgPlanets = Boolean(options?.hideBgPlanets);
  const hideBgCannon = Boolean(options?.hideBgCannon);

  switch (setId) {
    case "deep_space_pod":
      return {
        bgColor: "#040812",
        farLayer: (
          <g>
            <defs>
              <radialGradient id={`ds-neb1-${uid}`} cx="28%" cy="32%" r="58%">
                <stop offset="0%" stopColor="#0E7490" stopOpacity={0.52} />
                <stop offset="52%" stopColor="#1E1B4B" stopOpacity={0.32} />
                <stop offset="100%" stopColor="#040812" stopOpacity={0} />
              </radialGradient>
              <radialGradient id={`ds-neb2-${uid}`} cx="78%" cy="68%" r="52%">
                <stop offset="0%" stopColor="#9D174D" stopOpacity={0.32} />
                <stop offset="55%" stopColor="#0C4A6E" stopOpacity={0.22} />
                <stop offset="100%" stopColor="#040812" stopOpacity={0} />
              </radialGradient>
            </defs>
            <rect x={-220} y={-220} width={2360} height={1520} fill="#040812" />
            <rect x={-220} y={-220} width={2360} height={1520} fill={`url(#ds-neb1-${uid})`} />
            <rect x={-220} y={-220} width={2360} height={1520} fill={`url(#ds-neb2-${uid})`} />
            {/* Dense multi-depth starfield */}
            {Array.from({ length: 84 }).map((_, i) => {
              const sx = ((i * 211 + 37) % 2240) - 160;
              const sy = ((i * 139 + 29) % 1380) - 150;
              const tw = 0.25 + 0.72 * (0.5 + 0.5 * Math.sin(frame * 0.06 + i * 1.4));
              return <circle key={i} cx={sx} cy={sy} r={1.2 + (i % 4) * 0.9} fill={i % 5 === 0 ? "#BAE6FD" : "#F8FAFC"} opacity={tw} />;
            })}
            {/* Fractured curved planet horizon glowing cyan & molten amber */}
            <path d="M 520 1240 Q 1280 560 2200 880 L 2200 1320 L 520 1320 Z" fill="#07111F" stroke={NOIR_INK_CONTOUR} strokeWidth={5} />
            <path d="M 520 1240 Q 1280 560 2200 880" fill="none" stroke="#38E8FF" strokeWidth={14} opacity={0.42 * pulse} />
            <path d="M 700 1120 Q 1280 610 2180 870" fill="none" stroke="#E0F7FF" strokeWidth={3.5} opacity={0.85} />
            <path d="M 1180 920 L 1320 820 L 1460 880 L 1640 760" fill="none" stroke="#EA580C" strokeWidth={5} opacity={0.7 * pulse} />
          </g>
        ),
        midLayer: (
          <g>
            {/* Shaded metallic wreckage hull fragments */}
            <polygon points="180,260 320,220 340,280 220,320 155,295" fill="#182436" stroke="#0F172A" strokeWidth={4} />
            <path d="M 180 260 L 320 220" stroke="#38E8FF" strokeWidth={2.5} opacity={0.6} />
            <polygon points="1540,240 1660,210 1680,270 1560,290" fill="#131F2E" stroke="#0F172A" strokeWidth={4} />
          </g>
        ),
        foregroundLayer: (
          <g opacity={0.78}>
            <polygon points="-240,1260 -240,680 140,1040 200,1260" fill="#03050B" />
          </g>
        ),
      };

    case "colliding_earths":
      return {
        bgColor: "#0B0714",
        farLayer: (
          <g>
            <defs>
              <linearGradient id={`ce-sky-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#140A24" />
                <stop offset="50%" stopColor="#3B1020" />
                <stop offset="100%" stopColor="#091529" />
              </linearGradient>
              <radialGradient id={`ce-rift-${uid}`} cx="50%" cy="46%" r="50%">
                <stop offset="0%" stopColor="#FFAE42" stopOpacity={0.62 * pulse} />
                <stop offset="48%" stopColor="#FF3355" stopOpacity={0.3 * pulse} />
                <stop offset="100%" stopColor="#0B0714" stopOpacity={0} />
              </radialGradient>
            </defs>
            <rect x={-220} y={-220} width={2360} height={1520} fill={`url(#ce-sky-${uid})`} />
            <rect x={-220} y={-220} width={2360} height={1520} fill={`url(#ce-rift-${uid})`} />
            {Array.from({ length: 48 }).map((_, i) => {
              const sx = ((i * 239 + 41) % 2240) - 160;
              const sy = ((i * 151 + 17) % 1020) - 120;
              const tw = 0.28 + 0.6 * (0.5 + 0.5 * Math.sin(frame * 0.08 + i * 1.7));
              return <circle key={i} cx={sx} cy={sy} r={1.1 + (i % 3) * 0.8} fill="#E2E8F0" opacity={tw} />;
            })}
            {!hideBgPlanets && (
              <>
                <NoirPlanetEarth
                  variant="10005"
                  cx={340}
                  cy={420}
                  radius={245}
                  frame={frame}
                  fractureProgress={0.58}
                  energyPulse={pulse - 0.76}
                />
                <NoirPlanetEarth
                  variant="616"
                  cx={1600}
                  cy={400}
                  radius={235}
                  frame={frame}
                  fractureProgress={0.64}
                  energyPulse={pulse - 0.76}
                  rotationSpeed={-0.42}
                />
              </>
            )}
          </g>
        ),
        midLayer: (
          <g>
            <path d="M 960 -180 L 920 140 L 1005 320 L 910 540 L 995 790 L 940 1240" fill="none" stroke="#FFAE42" strokeWidth={12} opacity={0.68 * pulse} />
            <path d="M 960 -180 L 920 140 L 1005 320 L 910 540 L 995 790 L 940 1240" fill="none" stroke="#FFFFFF" strokeWidth={4} opacity={0.86} />
            <path d="M -220 1260 L -220 820 L 110 740 L 220 890 L 420 710 L 580 860 L 1360 880 L 1540 720 L 1780 860 L 2140 740 L 2140 1260 Z" fill="#0A0710" stroke={NOIR_INK_CONTOUR} strokeWidth={5} />
          </g>
        ),
        foregroundLayer: (
          <g opacity={0.82}>
            {/* 1.30x fractured rock ridges & outer-corner debris framing */}
            <polygon points="-240,1260 -240,740 -60,820 120,960 240,1260" fill="#050408" />
            <polygon points="2160,1260 2160,720 1980,820 1760,1010 1690,1260" fill="#050408" />
            <polygon points="-40,120 18,108 32,146 -22,162" fill="#0B0912" transform={`translate(0 ${(Math.sin(frame * 0.04) * 10).toFixed(1)})`} />
            <polygon points="1890,102 1940,88 1958,128 1906,144" fill="#0B0912" transform={`translate(0 ${(Math.cos(frame * 0.035) * 12).toFixed(1)})`} />
          </g>
        ),
      };

    case "ruined_ny_1127":
      return {
        bgColor: "#0B0D14",
        farLayer: (
          <g>
            <defs>
              <linearGradient id={`ny-sky-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#0C1324" />
                <stop offset="48%" stopColor="#2A1622" />
                <stop offset="100%" stopColor="#4A1F18" />
              </linearGradient>
            </defs>
            <rect x={-220} y={-220} width={2360} height={1520} fill={`url(#ny-sky-${uid})`} />
            {/* Dense distant skyscraper skyline with warm rimmed horizon glow */}
            {[
              [-140, 320, 170], [40, 440, 140], [190, 220, 180], [390, 360, 150],
              [560, 180, 170], [740, 380, 130], [890, 260, 180], [1090, 340, 140],
              [1240, 170, 220], [1490, 300, 160], [1680, 240, 190], [1890, 360, 180],
            ].map(([bx, by, bw], i) => (
              <g key={i}>
                <rect x={bx} y={by} width={bw} height={1020 - by} fill="#121826" stroke={NOIR_INK_CONTOUR} strokeWidth={3} />
                {/* Water tower silhouette atop every 3rd building */}
                {i % 3 === 0 && (
                  <g transform={`translate(${bx + bw * 0.5} ${by - 42})`}>
                    <line x1={-16} y1={42} x2={-12} y2={10} stroke="#0B101A" strokeWidth={4} />
                    <line x1={16} y1={42} x2={12} y2={10} stroke="#0B101A" strokeWidth={4} />
                    <rect x={-20} y={-14} width={40} height={28} fill="#182132" />
                    <polygon points="-24,-14 0,-30 24,-14" fill="#0E1420" />
                  </g>
                )}
                {/* Deterministic lit & broken window grid */}
                {Array.from({ length: 12 }).map((_, wi) => {
                  const wx = bx + 16 + (wi % 3) * ((bw - 36) / 2.2);
                  const wy = by + 26 + Math.floor(wi / 3) * 58;
                  const lit = (i * 7 + wi * 3) % 5 === 0;
                  return lit ? <rect key={wi} x={wx} y={wy} width={16} height={24} fill="#FFAE42" opacity={0.42} /> : <rect key={wi} x={wx} y={wy} width={16} height={24} fill="#090D16" opacity={0.75} />;
                })}
              </g>
            ))}

            {/* Detailed Swept Bat-Wing Goblin Gliders with twin emerald exhaust trails */}
            {[0, 1, 2].map((i) => {
              const gx = ((frame * (5 + i * 1.4) + i * 700) % 2400) - 240;
              const gy = 190 + i * 78 + Math.sin(frame * 0.08 + i) * 14;
              return (
                <g key={i} transform={`translate(${gx.toFixed(1)} ${gy.toFixed(1)}) rotate(-6) scale(${0.85 + i * 0.14})`}>
                  <line x1={-220} y1={4} x2={-48} y2={2} stroke="#2EE59D" strokeWidth={8} strokeLinecap="round" opacity={0.44} />
                  <path d="M -54 -6 L -14 -24 L 8 -14 L 78 2 L 22 14 L -10 22 L -46 8 Z" fill="#0B1312" stroke="#2EE59D" strokeWidth={2.5} />
                  <circle cx={-48} cy={2} r={7} fill="#4ADE80" />
                </g>
              );
            })}
          </g>
        ),
        midLayer: (
          <g>
            {/* Steel fire escapes & single weathered integrated WEEKLY BUGLE neon marquee */}
            <rect x={1220} y={180} width={560} height={880} fill="#0D121D" stroke={NOIR_INK_CONTOUR} strokeWidth={5} />
            {/* Steel roof support trusses */}
            <path d="M 1290 250 L 1340 160 L 1460 160 L 1510 250 M 1490 250 L 1540 160 L 1660 160 L 1710 250" fill="none" stroke="#334155" strokeWidth={6} />
            {/* Single clean diegetic WEEKLY BUGLE marquee (NEVER duplicated!) */}
            <g transform="translate(1500 326) rotate(-2.5)">
              <rect x={-258} y={-58} width={516} height={116} rx={10} fill="#141013" stroke="#78350F" strokeWidth={12} />
              <rect x={-246} y={-46} width={492} height={92} rx={6} fill="#1E1414" stroke="#FFAE42" strokeWidth={4} />
              <text x={0} y={18} textAnchor="middle" fontFamily="Impact, 'Arial Black', sans-serif" fontSize={54} letterSpacing={4} fill={pulse > 0.8 ? "#FDE68A" : "#F59E0B"}>
                WEEKLY BUGLE
              </text>
            </g>
            {/* Fire escape ladder grid on left edge of building */}
            <g stroke="#1E293B" strokeWidth={5} fill="none">
              <line x1={1242} y1={420} x2={1242} y2={840} />
              <line x1={1294} y1={420} x2={1294} y2={840} />
              {[460, 560, 660, 760].map((fy) => (
                <path key={fy} d={`M 1228 ${fy} L 1316 ${fy} M 1242 ${fy} L 1294 ${fy + 80}`} />
              ))}
            </g>
            <path d="M -180 780 Q 480 680 1240 820" fill="none" stroke="#CBD5E1" strokeWidth={3.5} opacity={0.35} />
            <rect x={-220} y={860} width={2360} height={420} fill="#07090F" />
          </g>
        ),
        foregroundLayer: (
          <g opacity={0.82}>
            {/* 1.30x bent steel girders & dangling rebar framing */}
            <polygon points="-240,1260 -240,420 120,620 156,1260" fill="#05060B" />
            <polygon points="40,-120 110,-120 42,560 -20,560" fill="#06080E" />
            <line x1={82} y1={520} x2={98} y2={690} stroke="#0B0E16" strokeWidth={8} strokeLinecap="round" />
            <polygon points="2160,1260 2160,480 1810,820 1770,1260" fill="#05060B" />
            <polygon points="1840,-120 1900,-120 1940,460 1880,460" fill="#06080E" />
          </g>
        ),
      };

    case "latveria_fortress":
    case "stasis_vault": {
      const isVault = setId === "stasis_vault";
      return {
        bgColor: "#041110",
        farLayer: (
          <g>
            <defs>
              <linearGradient id={`cat-bg-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#041614" />
                <stop offset="56%" stopColor={isVault ? "#0A2E28" : "#0D2D24"} />
                <stop offset="100%" stopColor="#030A09" />
              </linearGradient>
            </defs>
            <rect x={-220} y={-220} width={2360} height={1520} fill={`url(#cat-bg-${uid})`} />
            {/* Gothic tall stained lancet windows casting volumetric emerald shafts */}
            {[380, 960, 1540].map((wx) => (
              <g key={wx}>
                <path d={`M ${wx - 90} 760 L ${wx - 90} 280 Q ${wx} 80 ${wx + 90} 280 L ${wx + 90} 760 Z`} fill="#2EE59D" opacity={0.14 + 0.08 * pulse} stroke="#1B4D42" strokeWidth={8} />
                <line x1={wx} y1={130} x2={wx} y2={760} stroke="#0B221E" strokeWidth={8} />
                <line x1={wx - 90} y1={420} x2={wx + 90} y2={420} stroke="#0B221E" strokeWidth={7} />
                {/* Volumetric light beam slanted onto perspective floor */}
                <polygon points={`${wx - 80},260 ${wx + 80},260 ${wx + 240},1120 ${wx - 220},1120`} fill="#2EE59D" opacity={0.07} />
              </g>
            ))}
            {/* Ribbed Gothic stone cathedral arches */}
            {[160, 560, 1360, 1760].map((ax) => (
              <path key={ax} d={`M ${ax} 1020 L ${ax} 140 Q 960 -160 ${1920 - ax} 140`} fill="none" stroke="#183A33" strokeWidth={34} opacity={0.62} />
            ))}
          </g>
        ),
        midLayer: (
          <g>
            {/* Heavy iron pillars with beveled bases */}
            {[140, 1780].map((px) => (
              <g key={px}>
                <rect x={px - 52} y={-100} width={104} height={1100} fill="#081614" stroke={NOIR_INK_CONTOUR} strokeWidth={5} />
                <rect x={px + 20} y={-100} width={32} height={1100} fill="#2EE59D" opacity={0.18} />
              </g>
            ))}
            {/* Perspective polished dark stone floor with emerald reflection lines */}
            <rect x={-220} y={820} width={2360} height={460} fill="#050C0B" />
            <line x1={-220} y1={820} x2={2140} y2={820} stroke="#2EE59D" strokeWidth={4} opacity={0.55} />
            {[-720, -360, 0, 360, 720].map((off) => (
              <line key={off} x1={960 + off * 0.35} y1={820} x2={960 + off * 1.9} y2={1220} stroke="#1B4D42" strokeWidth={3.5} opacity={0.45} />
            ))}
          </g>
        ),
        foregroundLayer: (
          <g opacity={0.84}>
            {/* 1.30x stone cathedral pillars + swaying iron vault chains */}
            <rect x={-240} y={-100} width={228} height={1380} fill="#030707" />
            <rect x={1932} y={-100} width={228} height={1380} fill="#030707" />
            {[118, 1802].map((cx, idx) => {
              const sway = Math.sin(frame * 0.035 + idx * 1.4) * 9;
              return (
                <g key={cx} transform={`translate(${cx} -80) rotate(${(sway * 0.25).toFixed(2)})`}>
                  <line x1={0} y1={0} x2={0} y2={760} stroke="#040808" strokeWidth={14} strokeDasharray="34 18" strokeLinecap="round" />
                  <line x1={3} y1={0} x2={3} y2={760} stroke="#1B4D42" strokeWidth={3} strokeDasharray="34 18" opacity={0.5} />
                </g>
              );
            })}
          </g>
        ),
      };
    }

    case "cannon_battle_sentinel":
      return {
        bgColor: "#140812",
        farLayer: (
          <g>
            <defs>
              <linearGradient id={`sn-sky-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#1A081E" />
                <stop offset="52%" stopColor="#5B1124" />
                <stop offset="100%" stopColor="#1B0A12" />
              </linearGradient>
              <radialGradient id={`sn-glow-${uid}`} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FF3355" stopOpacity={0.72 * pulse} />
                <stop offset="100%" stopColor="#FF3355" stopOpacity={0} />
              </radialGradient>
            </defs>
            <rect x={-220} y={-220} width={2360} height={1520} fill={`url(#sn-sky-${uid})`} />

            {/* Towering menacing SOLID ARMORED BACKLIT SENTINEL COLOSSUSES */}
            {[1240, 1660].map((sx, idx) => (
              <g key={sx} transform={`translate(${sx} ${idx === 0 ? 450 : 510}) scale(${idx === 0 ? 1.05 : 0.78})`}>
                {/* Wide angular layered pauldrons & armored chest mass */}
                <path d="M -215 480 L -225 110 L -185 -74 L -94 -126 L 94 -126 L 185 -74 L 225 110 L 215 480 Z" fill="#12081B" stroke={NOIR_INK_CONTOUR} strokeWidth={6} />
                <path d="M -185 -74 L -94 -126 L -94 140 L -175 180 Z" fill="#2A1242" opacity={0.78} />
                {/* Heavy chest armor plates & cooling vents */}
                <path d="M -132 -54 L 0 -10 L 132 -54 L 98 186 L -98 186 Z" fill="#1B0E2E" stroke="#4C1D95" strokeWidth={3.5} />
                <path d="M -100 -108 L 100 -108" stroke="#A855F7" strokeWidth={5} opacity={0.62} />
                {/* Massive glowing magenta chest reactor turbine */}
                <circle cx={0} cy={52} r={82} fill={`url(#sn-glow-${uid})`} />
                <circle cx={0} cy={52} r={42} fill="#1E0C2E" stroke="#F43F5E" strokeWidth={7} />
                <circle cx={0} cy={52} r={18} fill="#FFE4E6" />
                {/* Armored neck ring & angular sculpted Sentinel helmet */}
                <rect x={-52} y={-136} width={104} height={24} fill="#0E0716" stroke="#4C1D95" strokeWidth={3} />
                <path d="M -72 -136 L -82 -214 L -48 -260 L 48 -260 L 82 -214 L 72 -136 L 38 -114 L -38 -114 Z" fill="#140A1E" stroke="#7E22CE" strokeWidth={4} />
                <polygon points="-58,-204 -14,-192 -18,-178 -56,-184" fill="#FF3355" />
                <polygon points="58,-204 14,-192 18,-178 56,-184" fill="#FF3355" />
                <path d="M -28 -148 L 28 -148" stroke="#9333EA" strokeWidth={6} />
                {/* Heavy articulated forearm + glowing palm repulsor */}
                <circle cx={-168} cy={186} r={48} fill={`url(#sn-glow-${uid})`} />
                <circle cx={-168} cy={186} r={15} fill="#FFE4E6" />
              </g>
            ))}
          </g>
        ),
        midLayer: (
          <g>
            {/* Burning battlefield rubble horizon */}
            <path d="M -220 1260 L -220 840 L 140 780 L 340 850 L 680 760 L 960 860 L 1280 780 L 1540 840 L 1840 760 L 2140 840 L 2140 1260 Z" fill="#09040B" stroke="#FF3355" strokeWidth={4} />
          </g>
        ),
        foregroundLayer: (
          <g opacity={0.82}>
            <polygon points="-240,1260 -240,700 160,980 220,1260" fill="#050207" />
            <polygon points="2160,1260 2160,700 1740,980 1680,1260" fill="#050207" />
          </g>
        ),
      };

    case "battleworld_throne":
      return {
        bgColor: "#08070E",
        farLayer: (
          <g>
            <defs>
              <linearGradient id={`bwt-sky-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#071919" />
                <stop offset="48%" stopColor="#1A1128" />
                <stop offset="100%" stopColor="#3B1A12" />
              </linearGradient>
              <radialGradient id={`bwt-aura-${uid}`} cx="50%" cy="46%" r="54%">
                <stop offset="0%" stopColor="#2EE59D" stopOpacity={0.34 * pulse} />
                <stop offset="52%" stopColor="#D8B35C" stopOpacity={0.18} />
                <stop offset="100%" stopColor="#08070E" stopOpacity={0} />
              </radialGradient>
            </defs>
            <rect x={-220} y={-220} width={2360} height={1520} fill={`url(#bwt-sky-${uid})`} />
            <ellipse cx={960} cy={460} rx={880} ry={560} fill={`url(#bwt-aura-${uid})`} />
            {/* Towering backlit Yggdrasil roots arcing behind God Emperor Throne */}
            <path d="M 960 720 Q 620 340 160 60 M 960 680 Q 1300 320 1760 60 M 960 620 L 960 -120" fill="none" stroke="#1E2C28" strokeWidth={42} strokeLinecap="round" />
            <path d="M 960 720 Q 620 340 160 60 M 960 680 Q 1300 320 1760 60" fill="none" stroke="#2EE59D" strokeWidth={6} opacity={0.55 * pulse} />
            {/* Massive spiked basalt throne silhouette */}
            <path d="M 620 880 L 600 310 L 700 180 L 820 260 L 960 20 L 1100 260 L 1220 180 L 1320 310 L 1300 880 Z" fill="#0F1420" stroke={NOIR_INK_CONTOUR} strokeWidth={6} />
            <path d="M 700 180 L 820 260 L 960 20 L 1100 260 L 1220 180" fill="none" stroke="#E3BE62" strokeWidth={5.5} opacity={0.86} />
          </g>
        ),
        midLayer: (
          <g>
            {/* Tiered obsidian dais steps */}
            <path d="M 380 960 L 520 790 L 1400 790 L 1540 960 Z" fill="#141A26" stroke={NOIR_INK_CONTOUR} strokeWidth={5} />
            <rect x={-220} y={870} width={2360} height={410} fill="#06050A" />
          </g>
        ),
        foregroundLayer: (
          <g opacity={0.82}>
            <polygon points="-240,1260 -240,680 180,960 220,1260" fill="#040407" />
            <polygon points="2160,1260 2160,680 1740,960 1700,1260" fill="#040407" />
          </g>
        ),
      };

    case "savage_land":
      return {
        bgColor: "#140908",
        farLayer: (
          <g>
            <defs>
              <linearGradient id={`sl-sky-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#1E090C" />
                <stop offset="48%" stopColor="#7C2214" />
                <stop offset="100%" stopColor="#1A0A08" />
              </linearGradient>
              <radialGradient id={`sl-sun-${uid}`} cx="24%" cy="30%" r="42%">
                <stop offset="0%" stopColor="#FEF08A" stopOpacity={0.9} />
                <stop offset="45%" stopColor="#F97316" stopOpacity={0.42} />
                <stop offset="100%" stopColor="#7C2214" stopOpacity={0} />
              </radialGradient>
            </defs>
            <rect x={-220} y={-220} width={2360} height={1520} fill={`url(#sl-sky-${uid})`} />
            <rect x={-220} y={-220} width={2360} height={1520} fill={`url(#sl-sun-${uid})`} />
            {/* Layered volcanic crags with glowing magma fissures (NOT an orange triangle!) */}
            <path d="M -220 880 L 140 620 L 380 710 L 660 500 L 920 690 L 1160 440 L 1320 260 L 1480 260 L 1660 480 L 1880 610 L 2140 520 L 2140 1240 L -220 1240 Z" fill="#1E0E0D" stroke={NOIR_INK_CONTOUR} strokeWidth={5} />
            {/* Glowing volcanic lava fissure veins */}
            <path d="M 1360 268 L 1340 390 L 1280 510 L 1310 660 M 1430 268 L 1470 430 L 1540 580 M 660 504 L 620 650 L 680 790" fill="none" stroke="#FB923C" strokeWidth={8} strokeLinecap="round" opacity={0.85 * pulse} />
            <path d="M 1360 268 L 1340 390 L 1280 510 M 1430 268 L 1470 430 L 1540 580" fill="none" stroke="#FEF08A" strokeWidth={3} strokeLinecap="round" opacity={0.9 * pulse} />
            {/* Towering rim-lit volcanic smoke plume */}
            <path d="M 1320 260 Q 1240 100 1390 -40 Q 1620 -80 1760 40 Q 1560 110 1480 260 Z" fill="#1F1414" opacity={0.78} />
          </g>
        ),
        midLayer: (
          <g>
            {/* Prehistoric giant fern canopy silhouettes */}
            <path d="M -200 940 Q 20 520 340 420 Q 170 660 90 940 Z" fill="#0B1910" />
            <path d="M 2120 940 Q 1860 500 1560 420 Q 1740 660 1830 940 Z" fill="#0B1910" />
            <rect x={-220} y={850} width={2360} height={440} fill="#120908" />
            <line x1={-220} y1={850} x2={2140} y2={850} stroke="#FFAE42" strokeWidth={5} opacity={0.56} />
          </g>
        ),
        foregroundLayer: (
          <g opacity={0.84}>
            <polygon points="-240,1260 -240,560 180,880 220,1260" fill="#080404" />
            <polygon points="2160,1260 2160,560 1740,880 1700,1260" fill="#080404" />
          </g>
        ),
      };

    case "earth828_home":
      return {
        bgColor: "#14121E",
        farLayer: (
          <g>
            <defs>
              <linearGradient id={`e8-sky-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#1B1932" />
                <stop offset="56%" stopColor="#6D3B26" />
                <stop offset="100%" stopColor="#D98A42" />
              </linearGradient>
            </defs>
            <rect x={-220} y={-220} width={2360} height={1520} fill={`url(#e8-sky-${uid})`} />
            <path d="M 1180 -180 L 1110 120 L 1220 260 L 1140 420" fill="none" stroke="#2EE59D" strokeWidth={9} opacity={0.62 * pulse} />
          </g>
        ),
        midLayer: (
          <g>
            <path d="M 280 820 L 280 510 L 580 340 L 880 510 L 880 820 Z" fill="#1C1924" stroke={NOIR_INK_CONTOUR} strokeWidth={5} />
            <rect x={410} y={580} width={96} height={110} fill="#FFAE42" opacity={0.86} stroke={NOIR_INK_CONTOUR} strokeWidth={4} />
            <rect x={630} y={580} width={96} height={110} fill="#FFAE42" opacity={0.82} stroke={NOIR_INK_CONTOUR} strokeWidth={4} />
            <rect x={-220} y={820} width={2360} height={440} fill="#100D14" />
            <line x1={-220} y1={780} x2={2140} y2={780} stroke="#E2E8F0" strokeWidth={12} opacity={0.78} />
            {Array.from({ length: 28 }).map((_, i) => (
              <polygon key={i} points={`${i * 88 - 160},860 ${i * 88 - 160},720 ${i * 88 - 142},698 ${i * 88 - 124},720 ${i * 88 - 124},860`} fill="#CBD5E1" stroke={NOIR_INK_CONTOUR} strokeWidth={3} opacity={0.86} />
            ))}
          </g>
        ),
        foregroundLayer: (
          <g opacity={0.72}>
            <ellipse cx={80} cy={1040} rx={220} ry={180} fill="#09070D" />
            <ellipse cx={1840} cy={1040} rx={240} ry={200} fill="#09070D" />
          </g>
        ),
      };

    case "avengers_war_room":
      return {
        bgColor: "#070D18",
        farLayer: (
          <g>
            <rect x={-220} y={-220} width={2360} height={1520} fill="#070E1A" />
            <g stroke="#38E8FF" strokeWidth={2} opacity={0.12}>
              {Array.from({ length: 14 }).map((_, i) => (
                <line key={`v-${i}`} x1={i * 180 - 160} y1={-200} x2={i * 180 - 160} y2={1200} />
              ))}
            </g>
          </g>
        ),
        midLayer: (
          <g>
            <ellipse cx={960} cy={780} rx={520} ry={96} fill="#0C1C30" stroke="#38E8FF" strokeWidth={4} opacity={0.7} />
            <rect x={-220} y={840} width={2360} height={440} fill="#05080F" />
          </g>
        ),
        foregroundLayer: (
          <g opacity={0.72}>
            <polygon points="-240,1260 -240,360 110,600 130,1260" fill="#04070D" />
            <polygon points="2160,1260 2160,360 1810,600 1790,1260" fill="#04070D" />
          </g>
        ),
      };

    case "dead_tva_yggdrasil":
      return {
        bgColor: "#080614",
        farLayer: (
          <g>
            <defs>
              <linearGradient id={`yg-sky-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#050814" />
                <stop offset="56%" stopColor="#1A0F30" />
                <stop offset="100%" stopColor="#06040E" />
              </linearGradient>
              <radialGradient id={`yg-gl-${uid}`} cx="50%" cy="42%" r="54%">
                <stop offset="0%" stopColor="#2EE59D" stopOpacity={0.34 * pulse} />
                <stop offset="52%" stopColor="#6B3FA0" stopOpacity={0.28} />
                <stop offset="100%" stopColor="#050814" stopOpacity={0} />
              </radialGradient>
            </defs>
            <rect x={-220} y={-220} width={2360} height={1520} fill={`url(#yg-sky-${uid})`} />
            <ellipse cx={960} cy={460} rx={900} ry={580} fill={`url(#yg-gl-${uid})`} />
            {/* Massive gnarled hollowed cosmic Yggdrasil trunk & sweeping multi-branch canopy */}
            <path d="M 600 1000 Q 780 740 810 490 Q 824 300 960 200 Q 1096 300 1110 490 Q 1140 740 1320 1000 Z" fill="#1A1230" stroke={NOIR_INK_CONTOUR} strokeWidth={6} />
            <path d="M 960 520 Q 660 290 180 80 M 960 480 Q 1260 280 1740 80 M 960 440 L 960 -100" fill="none" stroke="#2D2050" strokeWidth={34} strokeLinecap="round" />
            <path d="M 960 520 Q 660 290 180 80 M 960 480 Q 1260 280 1740 80 M 960 440 L 960 -100" fill="none" stroke="#2EE59D" strokeWidth={7} opacity={0.62 * pulse} />
            <path d="M 880 620 Q 580 560 220 620 M 1040 620 Q 1340 560 1700 620" fill="none" stroke="#23193F" strokeWidth={20} strokeLinecap="round" opacity={0.7} />
          </g>
        ),
        midLayer: (
          <g>
            {/* Dark shadowed shattered basalt monolith chunks anchored into root floor */}
            <polygon points="180,880 280,710 410,770 460,880" fill="#110A1E" stroke={NOIR_INK_CONTOUR} strokeWidth={4.5} />
            <path d="M 280 710 L 410 770" stroke="#6B5EA8" strokeWidth={3} opacity={0.55} />
            <polygon points="1480,880 1560,720 1720,760 1780,880" fill="#110A1E" stroke={NOIR_INK_CONTOUR} strokeWidth={4.5} />
            <path d="M 1560 720 L 1720 760" stroke="#6B5EA8" strokeWidth={3} opacity={0.55} />
            <rect x={-220} y={870} width={2360} height={420} fill="#06040E" />
          </g>
        ),
        foregroundLayer: (
          <g opacity={0.82}>
            <polygon points="-240,1260 -240,600 180,920 240,1260" fill="#04030A" />
            <polygon points="2160,1260 2160,580 1740,920 1680,1260" fill="#04030A" />
          </g>
        ),
      };

    case "cannon_battle_ocean":
      return {
        bgColor: "#041220",
        farLayer: (
          <g>
            <defs>
              <linearGradient id={`oc-sky-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#050D1A" />
                <stop offset="48%" stopColor="#0A2844" />
                <stop offset="100%" stopColor="#031526" />
              </linearGradient>
              <linearGradient id={`oc-ray-${uid}`} x1="50%" y1="0%" x2="50%" y2="100%">
                <stop offset="0%" stopColor="#7DD3FC" stopOpacity={0.28} />
                <stop offset="100%" stopColor="#062238" stopOpacity={0} />
              </linearGradient>
            </defs>
            <rect x={-220} y={-220} width={2360} height={1520} fill={`url(#oc-sky-${uid})`} />
            {/* Storm cloud bank + volumetric lightning shafts */}
            <path d="M -220 260 Q 120 120 460 220 Q 820 80 1220 210 Q 1580 110 2140 240 L 2140 -220 L -220 -220 Z" fill="#071525" opacity={0.92} />
            <polygon points="360,120 560,120 300,1080 60,1080" fill={`url(#oc-ray-${uid})`} />
            <polygon points="1240,140 1480,140 1680,1080 1320,1080" fill={`url(#oc-ray-${uid})`} />
            {/* Sunken tilted metallic plasma turret churning beneath the storm surge (hidden when hero renders dome cannon) */}
            {!hideBgCannon && (
              <NoirPlasmaCannonProp
                x={960}
                y={540 + Math.sin(frame * 0.06) * 14}
                scale={1.25}
                rotationDeg={24 + Math.sin(frame * 0.04) * 2.5}
                frame={frame}
                chargeProgress={0.62}
                firing={false}
                accent="#38BDF8"
                energyPulse={pulse - 0.76}
              />
            )}
          </g>
        ),
        midLayer: (
          <g>
            {/* Churning layered storm-surge swells & sea-foam crests */}
            <path
              d={`M -220 ${610 + Math.sin(frame * 0.07) * 18} Q 220 ${470 + Math.cos(frame * 0.08) * 26} 620 ${640 + Math.sin(frame * 0.06) * 18} Q 1080 ${790 + Math.cos(frame * 0.07) * 22} 1540 ${560 + Math.sin(frame * 0.09) * 24} Q 1860 ${440 + Math.cos(frame * 0.06) * 16} 2140 ${620 + Math.sin(frame * 0.07) * 18} L 2140 1260 L -220 1260 Z`}
              fill="#072D4B"
              opacity={0.78}
              stroke="#7DD3FC"
              strokeWidth={6}
            />
            <path
              d={`M -220 ${740 + Math.cos(frame * 0.08) * 16} Q 260 ${620 + Math.sin(frame * 0.07) * 22} 760 ${760 + Math.cos(frame * 0.09) * 18} Q 1240 ${880 + Math.sin(frame * 0.08) * 20} 1680 ${690 + Math.cos(frame * 0.06) * 16} Q 1920 ${620 + Math.sin(frame * 0.07) * 14} 2140 ${720 + Math.cos(frame * 0.08) * 16} L 2140 1260 L -220 1260 Z`}
              fill="#041A2E"
              stroke="#38E8FF"
              strokeWidth={4.5}
            />
            {/* Driven white foam spray flecks */}
            {Array.from({ length: 18 }).map((_, i) => {
              const sx = ((i * 173 + frame * 9) % 2280) - 180;
              const sy = 560 + Math.sin(i * 1.8 + frame * 0.14) * 120;
              return <ellipse key={i} cx={sx} cy={sy} rx={6 + (i % 4) * 3} ry={2.8} fill="#E0F2FE" opacity={0.45} />;
            })}
          </g>
        ),
        foregroundLayer: (
          <g opacity={0.78}>
            <ellipse cx={60} cy={1040} rx={320} ry={150} fill="#020911" />
            <ellipse cx={1860} cy={1040} rx={340} ry={150} fill="#020911" />
          </g>
        ),
      };

    case "cannon_battle_core":
      return {
        bgColor: "#140708",
        farLayer: (
          <g>
            <defs>
              <radialGradient id={`cc-g-${uid}`} cx="50%" cy="50%" r="58%">
                <stop offset="0%" stopColor="#FEF08A" stopOpacity={0.78 * pulse} />
                <stop offset="42%" stopColor="#EA580C" stopOpacity={0.58} />
                <stop offset="100%" stopColor="#140708" stopOpacity={1} />
              </radialGradient>
            </defs>
            <rect x={-220} y={-220} width={2360} height={1520} fill={`url(#cc-g-${uid})`} />
            {[260, 600, 1320, 1660].map((rx) => (
              <rect key={rx} x={rx} y={-220} width={72} height={1520} fill="#1E0C0C" stroke={NOIR_INK_CONTOUR} strokeWidth={5} />
            ))}
          </g>
        ),
        midLayer: (
          <g>
            <circle cx={960} cy={500} r={240 + Math.sin(frame * 0.4) * 14} fill="none" stroke="#FFAE42" strokeWidth={12} strokeDasharray="36 22" opacity={0.68} />
            <rect x={-220} y={850} width={2360} height={420} fill="#0C0506" />
          </g>
        ),
        foregroundLayer: (
          <g opacity={0.8}>
            <polygon points="-240,1260 -240,-100 180,140 220,1260" fill="#080304" />
            <polygon points="2160,1260 2160,-100 1740,140 1700,1260" fill="#080304" />
          </g>
        ),
      };

    case "gladiator_arena":
      return {
        bgColor: "#14090C",
        farLayer: (
          <g>
            <defs>
              <linearGradient id={`ga-sky-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#090407" />
                <stop offset="48%" stopColor="#260A10" />
                <stop offset="100%" stopColor="#421214" />
              </linearGradient>
              <linearGradient id={`ga-spot-${uid}`} x1="50%" y1="0%" x2="50%" y2="100%">
                <stop offset="0%" stopColor="#FFAE42" stopOpacity={0.34 * pulse} />
                <stop offset="100%" stopColor="#FF3355" stopOpacity={0} />
              </linearGradient>
            </defs>
            <rect x={-220} y={-220} width={2360} height={1520} fill={`url(#ga-sky-${uid})`} />
            {/* Dramatic sweeping arena spotlight beams */}
            <polygon
              points={`${360 + Math.sin(frame * 0.025) * 40},-180 ${540 + Math.sin(frame * 0.025) * 40},-180 1080,1080 620,1080`}
              fill={`url(#ga-spot-${uid})`}
            />
            <polygon
              points={`${1380 - Math.sin(frame * 0.022) * 40},-180 ${1560 - Math.sin(frame * 0.022) * 40},-180 1320,1080 860,1080`}
              fill={`url(#ga-spot-${uid})`}
            />
            {/* Tiered colosseum arches + dense roaring crowd silhouettes */}
            {[290, 460, 620].map((ry, ti) => (
              <g key={ry}>
                <path
                  d={`M -220 ${ry + 70} Q 960 ${ry - 160} 2140 ${ry + 70} L 2140 ${ry + 180} L -220 ${ry + 180} Z`}
                  fill={ti === 0 ? "#1C080D" : ti === 1 ? "#14060A" : "#0D0407"}
                  stroke={ti === 0 ? "#991B1B" : "#451A1C"}
                  strokeWidth={6}
                />
                {/* Tiny backlit spectator head/shoulder silhouettes curving along tier */}
                {Array.from({ length: 28 }).map((_, si) => {
                  const u = si / 27;
                  const px = -140 + u * 2200;
                  const curveY = (1 - u) * (1 - u) * (ry + 70) + 2 * (1 - u) * u * (ry - 160) + u * u * (ry + 70);
                  const cheer = Math.sin(frame * 0.14 + si * 1.3 + ti) * 4;
                  return (
                    <g key={si} transform={`translate(${px.toFixed(1)} ${(curveY - 8 + cheer).toFixed(1)})`}>
                      <circle cx={0} cy={-16} r={9 + (ti * 2)} fill="#080305" />
                      <path d={`M ${-13 - ti * 2} 8 Q 0 -10 ${13 + ti * 2} 8 Z`} fill="#080305" />
                    </g>
                  );
                })}
                {/* Flickering arena torches */}
                {ti === 1 && [280, 960, 1640].map((tx, tidx) => (
                  <circle key={tx} cx={tx} cy={ry - 32 - (tidx === 1 ? 48 : 0)} r={12 + Math.sin(frame * 0.35 + tidx) * 3} fill="#FFAE42" opacity={0.75} />
                ))}
              </g>
            ))}
          </g>
        ),
        midLayer: (
          <g>
            <rect x={-220} y={780} width={2360} height={520} fill="#1A0E0C" />
            <line x1={-220} y1={780} x2={2140} y2={780} stroke="#FF3355" strokeWidth={5} opacity={0.62} />
            {/* Arena stone pillars & iron gate grate */}
            {[180, 1740].map((px) => (
              <rect key={px} x={px - 44} y={80} width={88} height={740} fill="#12070A" stroke="#3F1518" strokeWidth={4} />
            ))}
          </g>
        ),
        foregroundLayer: (
          <g opacity={0.86}>
            {/* 1.30x heavy hanging iron chains swaying across foreground */}
            <polygon points="-240,1260 -240,360 120,760 140,1260" fill="#080405" />
            <polygon points="2160,1260 2160,360 1800,760 1780,1260" fill="#080405" />
            {[170, 310, 1610, 1750].map((cx, idx) => {
              const sway = Math.sin(frame * 0.04 + idx * 1.15) * 11;
              const len = idx === 1 || idx === 2 ? 480 : 760;
              return (
                <g key={cx} transform={`translate(${cx} -100) rotate(${(sway * 0.32).toFixed(2)})`}>
                  <line x1={0} y1={0} x2={0} y2={len} stroke="#070305" strokeWidth={18} strokeDasharray="36 18" strokeLinecap="round" />
                  <line x1={4} y1={0} x2={4} y2={len} stroke="#7F1D1D" strokeWidth={3.5} strokeDasharray="36 18" opacity={0.65} />
                  {/* Heavy iron shackle hook */}
                  <circle cx={0} cy={len + 18} r={22} fill="none" stroke="#0B0608" strokeWidth={10} />
                </g>
              );
            })}
          </g>
        ),
      };

    case "crash_site_1438":
    default:
      return {
        bgColor: "#070B14",
        farLayer: (
          <g>
            <defs>
              <linearGradient id={`cr-sky-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#050912" />
                <stop offset="56%" stopColor="#0C243A" />
                <stop offset="100%" stopColor="#2E130B" />
              </linearGradient>
            </defs>
            <rect x={-220} y={-220} width={2360} height={1520} fill={`url(#cr-sky-${uid})`} />
            <path d="M -220 860 L 120 560 L 380 680 L 660 440 L 940 690 L 1260 460 L 1560 660 L 1840 480 L 2140 680 L 2140 1260 L -220 1260 Z" fill="#0B1322" stroke="#1E293B" strokeWidth={3} />
            <path d="M 660 440 L 940 690 M 1260 460 L 1560 660" fill="none" stroke="#38E8FF" strokeWidth={3.5} opacity={0.48} />
          </g>
        ),
        midLayer: (
          <g>
            <rect x={-220} y={840} width={2360} height={440} fill="#080C14" />
            <line x1={-220} y1={840} x2={2140} y2={840} stroke="#38E8FF" strokeWidth={6} opacity={0.72} />
            <path d="M 180 845 Q 680 810 1240 850" fill="none" stroke="#EA580C" strokeWidth={10} opacity={0.58 * pulse} />
          </g>
        ),
        foregroundLayer: (
          <g opacity={0.76}>
            <polygon points="-240,1260 -240,780 180,980 220,1260" fill="#04060B" />
            <polygon points="2160,1260 2160,780 1740,980 1700,1260" fill="#04060B" />
          </g>
        ),
      };
  }
};

export {
  DetailedEscapePodProp as BurningEscapePodProp,
  DetailedStarkCrashHullProp as StarkSolutionsHullProp,
};
