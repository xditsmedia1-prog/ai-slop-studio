import React, { useId } from "react";
import { NOIR_INK_CONTOUR, computeDepthPlaneOffset } from "../../explainer25d/puppets/noirMotionV2";

function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, "");
}

/* ============================================================================
 * 1. DETAILED BAT-WING GOBLIN GLIDER SQUAD (PURE-CODE SVG)
 *    - Swept armored bat wings, twin emerald exhaust trails, nose ordnance pods
 * ============================================================================ */

export const GoblinGliderSquad: React.FC<{
  frame: number;
  count?: number;
  diving?: boolean;
  scale?: number;
  originY?: number;
}> = ({ frame, count = 3, diving = false, scale = 1, originY = 260 }) => {
  const uid = sanitizeId(useId());
  const pulse = 0.72 + 0.28 * Math.sin(frame * 0.48);

  return (
    <g>
      <defs>
        <linearGradient id={`gg-jet-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#10B981" stopOpacity={0} />
          <stop offset="52%" stopColor="#2EE59D" stopOpacity={0.58 * pulse} />
          <stop offset="100%" stopColor="#ECFDF5" stopOpacity={0.95 * pulse} />
        </linearGradient>
        <linearGradient id={`gg-hull-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#475569" />
          <stop offset="48%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#090D12" />
        </linearGradient>
      </defs>
      {Array.from({ length: count }).map((_, i) => {
        const s = (diving ? 1.18 - i * 0.16 : 0.76 + (i % 2) * 0.18) * scale;
        const gx = diving
          ? [235, 595, 415][i % 3] + Math.sin(frame * 0.11 + i * 1.7) * 24
          : ((frame * (6.2 + i * 1.6) + i * 390) % 1460) - 220;
        const gy = diving
          ? originY + [10, 125, 240][i % 3] + ((frame * (3.2 + i * 0.7)) % 95) - 20
          : originY + i * 112 + Math.sin(frame * 0.09 + i * 1.5) * 20;
        const rot = diving ? [24, 16, 28][i % 3] : -7;
        return (
          <g
            key={i}
            transform={`translate(${gx.toFixed(1)} ${gy.toFixed(1)}) rotate(${rot}) scale(${s.toFixed(3)})`}
          >
            {/* Twin glowing emerald afterburner plumes */}
            <polygon points="-290,-22 -48,-16 -48,2 -240,8" fill={`url(#gg-jet-${uid})`} />
            <polygon points="-260,8 -48,2 -48,20 -290,26" fill={`url(#gg-jet-${uid})`} />
            {/* Swept bat-wing armored hull */}
            <path
              d="M -66 -18 L -18 -58 L 28 -36 L 106 -6 L 44 18 L 62 34 L -10 38 L -58 22 Z"
              fill={`url(#gg-hull-${uid})`}
              stroke={NOIR_INK_CONTOUR}
              strokeWidth={4.2}
              strokeLinejoin="round"
            />
            {/* Wing bevel edge + emerald rim */}
            <path
              d="M -52 -16 L -16 -48 L 24 -30 L 96 -5"
              fill="none"
              stroke="#2EE59D"
              strokeWidth={3.5}
              strokeLinecap="round"
              opacity={0.85}
            />
            {/* Silhouette pilot hunched into cockpit */}
            <path
              d="M -18 -14 Q -4 -52 18 -38 L 28 -10 L -16 -6 Z"
              fill="#0D1418"
              stroke={NOIR_INK_CONTOUR}
              strokeWidth={3}
            />
            <polygon points="10,-32 22,-30 18,-23 8,-25" fill="#FDE047" />
            {/* Twin engine nacelles + nose rocket glow */}
            <circle cx={-50} cy={-8} r={9} fill="#34D399" />
            <circle cx={-50} cy={12} r={9} fill="#34D399" />
            <circle cx={102} cy={-5} r={5} fill="#FB923C" opacity={pulse} />
          </g>
        );
      })}
    </g>
  );
};

/* ============================================================================
 * 2. VERTICAL 9:16 RUINED NY SKYLINE + SINGLE WEATHERED "WEEKLY BUGLE" MARQUEE
 *    - Horizon strictly lowered to 74% (y = 1420)
 *    - All readable marquee geometry kept inside x <= 910
 *    - 1.30x foreground steel girder framing element
 * ============================================================================ */

export const VerticalRuinedNYSkyline: React.FC<{
  frame: number;
  cameraX?: number;
  cameraY?: number;
  marqueeFocus?: boolean;
  horizonY?: number;
  showGliders?: boolean;
}> = ({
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
  const neonPulse = 0.78 + 0.22 * Math.sin(frame * 0.28 + Math.sin(frame * 0.7));
  const flickerDim = marqueeFocus && (frame % 17 === 0 || frame % 29 === 0) ? 0.55 : 1;

  const towers: readonly [number, number, number][] = [
    [-160, 480, 175],
    [25, 620, 140],
    [175, 340, 185],
    [370, 520, 145],
    [525, 290, 195],
    [730, 540, 150],
    [890, 380, 175],
    [1070, 560, 180],
  ];

  return (
    <g>
      <defs>
        <linearGradient id={`vny-sky-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#090F1E" />
          <stop offset="46%" stopColor="#261420" />
          <stop offset="76%" stopColor="#5C2014" />
          <stop offset="100%" stopColor="#0A070D" />
        </linearGradient>
        <radialGradient id={`vny-fire-${uid}`} cx="44%" cy="72%" r="48%">
          <stop offset="0%" stopColor="#FFAE42" stopOpacity={0.34} />
          <stop offset="55%" stopColor="#EA580C" stopOpacity={0.14} />
          <stop offset="100%" stopColor="#0A070D" stopOpacity={0} />
        </radialGradient>
        <filter id={`vny-fgblur-${uid}`} x="-15%" y="-15%" width="130%" height="130%">
          <feGaussianBlur stdDeviation={fg.blurPx} />
        </filter>
      </defs>

      {/* Overscan sky bleed */}
      <rect x={-220} y={-220} width={1520} height={2360} fill={`url(#vny-sky-${uid})`} />
      <rect x={-220} y={-220} width={1520} height={2360} fill={`url(#vny-fire-${uid})`} />

      {/* Far plane (0.45x): tall ruined NY skyscrapers + water towers + distant gliders */}
      <g transform={`translate(${far.x.toFixed(2)} ${far.y.toFixed(2)})`}>
        {towers.map(([bx, by, bw], i) => (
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
            {/* Jagged damaged roof lip */}
            {i % 2 === 0 && (
              <polygon
                points={`${bx},${by} ${bx + bw * 0.35},${by - 28} ${bx + bw * 0.65},${by + 16} ${bx + bw},${by - 12} ${bx + bw},${by + 12} ${bx},${by + 12}`}
                fill="#111724"
              />
            )}
            {/* Classic NY wooden rooftop water tower */}
            {i % 3 === 0 && (
              <g transform={`translate(${bx + bw * 0.5} ${by - 48})`}>
                <line x1={-16} y1={48} x2={-11} y2={10} stroke="#090D16" strokeWidth={5} />
                <line x1={16} y1={48} x2={11} y2={10} stroke="#090D16" strokeWidth={5} />
                <rect x={-24} y={-20} width={48} height={32} fill="#182132" />
                <polygon points="-29,-20 0,-42 29,-20" fill="#0B101A" />
              </g>
            )}
            {/* Warm burning window grid */}
            {Array.from({ length: 14 }).map((_, wi) => {
              const wx = bx + 18 + (wi % 3) * ((bw - 44) / 2.2);
              const wy = by + 34 + Math.floor(wi / 3) * 82;
              if (wy > horizonY - 60) return null;
              const lit = (i * 7 + wi * 3) % 4 === 0;
              return (
                <rect
                  key={wi}
                  x={wx}
                  y={wy}
                  width={18}
                  height={28}
                  fill={lit ? "#FFAE42" : "#070A12"}
                  opacity={lit ? 0.52 : 0.72}
                />
              );
            })}
          </g>
        ))}

        {showGliders && <GoblinGliderSquad frame={frame} count={3} originY={185} scale={0.68} />}
      </g>

      {/* Mid plane (0.75x): weathered Bugle rooftop tower + SINGLE WEEKLY BUGLE marquee inside x<=910 */}
      <g transform={`translate(${mid.x.toFixed(2)} ${mid.y.toFixed(2)})`}>
        {/* Bugle brick-and-steel building rising cleanly inside safe zone x=140..845 */}
        <g
          transform={
            marqueeFocus
              ? "translate(462 630) rotate(-3.5) scale(1.24) translate(-462 -630)"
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
          {/* Steel roof trusses */}
          <path
            d="M 210 560 L 265 445 L 430 445 L 485 560 M 445 560 L 500 445 L 665 445 L 720 560"
            fill="none"
            stroke="#334155"
            strokeWidth={7}
          />
          <line x1={230} y1={502} x2={700} y2={502} stroke="#475569" strokeWidth={4} />
          {/* Fire escape zig-zag */}
          <g stroke="#1E293B" strokeWidth={5.5} fill="none">
            <line x1={186} y1={760} x2={186} y2={1260} />
            <line x1={250} y1={760} x2={250} y2={1260} />
            {[800, 920, 1040, 1160].map((fy) => (
              <path key={fy} d={`M 172 ${fy} L 264 ${fy} M 186 ${fy} L 250 ${fy + 96}`} />
            ))}
          </g>
          {/* Single clean weathered WEEKLY BUGLE neon marquee (NEVER duplicated!) */}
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
              opacity={flickerDim}
            />
            {/* Weathered burnt scorch corner streaks */}
            <path d="M 190 -48 L 258 -12 M -258 34 L -188 48" stroke="#09070B" strokeWidth={14} opacity={0.48} />
            <text
              x={0}
              y={22}
              textAnchor="middle"
              fontFamily="Impact, 'Arial Black', sans-serif"
              fontSize={62}
              letterSpacing={4}
              fill={neonPulse > 0.85 ? "#FEF08A" : "#F59E0B"}
              opacity={flickerDim}
            >
              WEEKLY BUGLE
            </text>
          </g>
          {/* Taut stray Spider web cable crossing mid-ground */}
          <path d="M -200 1080 Q 340 930 780 1050" fill="none" stroke="#CBD5E1" strokeWidth={3.5} opacity={0.42} />
        </g>

        {/* Lowered horizon street rubble plane (74% height = y 1420) */}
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

      {/* Foreground framing (1.30x blurred steel girders sweeping past left & lower corners) */}
      <g transform={`translate(${fg.x.toFixed(2)} ${fg.y.toFixed(2)})`} filter={`url(#vny-fgblur-${uid})`} opacity={0.86}>
        <polygon points="-240,2140 -240,240 62,240 12,2140" fill="#04050A" />
        <polygon points="-14,-140 84,-140 24,780 -44,780" fill="#05070D" />
        {/* Steel rivet notches */}
        <line x1={38} y1={140} x2={-18} y2={760} stroke="#1E293B" strokeWidth={5} strokeDasharray="18 28" opacity={0.4} />
        <polygon points="1320,2140 1320,1160 1030,1440 990,2140" fill="#04050A" />
      </g>
    </g>
  );
};

/* ============================================================================
 * 3. VERTICAL GOTHIC CATHEDRAL STASIS VAULT BACKDROP (1080x1920)
 *    - Ribbed stone arches, stained emerald lancets casting volumetric shafts
 *    - 1.30x foreground swaying iron vault chains
 * ============================================================================ */

export const GothicVaultBackdrop: React.FC<{
  frame: number;
  cameraX?: number;
  cameraY?: number;
  horizonY?: number;
  showChains?: boolean;
}> = ({ frame, cameraX = 0, cameraY = 0, horizonY = 1430, showChains = true }) => {
  const uid = sanitizeId(useId());
  const far = computeDepthPlaneOffset(cameraX, cameraY, "far");
  const mid = computeDepthPlaneOffset(cameraX, cameraY, "mid");
  const fg = computeDepthPlaneOffset(cameraX, cameraY, "foreground");
  const pulse = 0.74 + 0.26 * Math.sin(frame * 0.085);

  return (
    <g>
      <defs>
        <linearGradient id={`gv-bg-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#031210" />
          <stop offset="52%" stopColor="#0A2E27" />
          <stop offset="78%" stopColor="#071C19" />
          <stop offset="100%" stopColor="#020707" />
        </linearGradient>
        <radialGradient id={`gv-aura-${uid}`} cx="43%" cy="46%" r="54%">
          <stop offset="0%" stopColor="#2EE59D" stopOpacity={0.28 * pulse} />
          <stop offset="100%" stopColor="#031210" stopOpacity={0} />
        </radialGradient>
        <filter id={`gv-fgblur-${uid}`} x="-15%" y="-15%" width="130%" height="130%">
          <feGaussianBlur stdDeviation={fg.blurPx} />
        </filter>
      </defs>

      <rect x={-220} y={-220} width={1520} height={2360} fill={`url(#gv-bg-${uid})`} />
      <rect x={-220} y={-220} width={1520} height={2360} fill={`url(#gv-aura-${uid})`} />

      {/* Far plane (0.45x): tall lancet stained glass windows + volumetric emerald light shafts */}
      <g transform={`translate(${far.x.toFixed(2)} ${far.y.toFixed(2)})`}>
        {[200, 460, 720].map((wx) => (
          <g key={wx}>
            <path
              d={`M ${wx - 74} 1180 L ${wx - 74} 420 Q ${wx} 190 ${wx + 74} 420 L ${wx + 74} 1180 Z`}
              fill="#2EE59D"
              opacity={0.14 + 0.08 * pulse}
              stroke="#1B4D42"
              strokeWidth={8}
            />
            <line x1={wx} y1={240} x2={wx} y2={1180} stroke="#0B221E" strokeWidth={8} />
            <line x1={wx - 74} y1={620} x2={wx + 74} y2={620} stroke="#0B221E" strokeWidth={7} />
            <polygon
              points={`${wx - 68},400 ${wx + 68},400 ${wx + 195},${horizonY + 260} ${wx - 175},${horizonY + 260}`}
              fill="#2EE59D"
              opacity={0.075}
            />
          </g>
        ))}
        {/* Pointed ribbed Gothic cathedral arches soaring over frame */}
        {[80, 220, 700, 840].map((ax) => (
          <path
            key={ax}
            d={`M ${ax} ${horizonY + 40} L ${ax} 360 Q 460 -80 ${920 - ax} 360`}
            fill="none"
            stroke="#163830"
            strokeWidth={28}
            opacity={0.68}
          />
        ))}
      </g>

      {/* Mid plane (0.75x): stone vault pillars + lowered emerald-reflected stone floor */}
      <g transform={`translate(${mid.x.toFixed(2)} ${mid.y.toFixed(2)})`}>
        {[36, 885].map((px) => (
          <g key={px}>
            <rect
              x={px - 36}
              y={-120}
              width={72}
              height={horizonY + 340}
              fill="#071513"
              stroke={NOIR_INK_CONTOUR}
              strokeWidth={5}
            />
            <rect x={px + 10} y={-120} width={22} height={horizonY + 340} fill="#2EE59D" opacity={0.18} />
          </g>
        ))}
        <rect x={-220} y={horizonY} width={1520} height={740} fill="#040B0A" />
        <line x1={-220} y1={horizonY} x2={1300} y2={horizonY} stroke="#2EE59D" strokeWidth={4} opacity={0.58} />
        {[-380, -180, 0, 180, 380].map((off) => (
          <line
            key={off}
            x1={460 + off * 0.4}
            y1={horizonY}
            x2={460 + off * 1.9}
            y2={horizonY + 420}
            stroke="#1B4D42"
            strokeWidth={3.5}
            opacity={0.44}
          />
        ))}
      </g>

      {/* Foreground (1.30x): heavy swaying iron vault chains framing left & right edges */}
      {showChains && (
        <g transform={`translate(${fg.x.toFixed(2)} ${fg.y.toFixed(2)})`} filter={`url(#gv-fgblur-${uid})`} opacity={0.86}>
          {[92, 836, 980].map((cx, idx) => {
            const sway = Math.sin(frame * 0.042 + idx * 1.55) * 8;
            return (
              <g key={cx} transform={`translate(${cx} -120) rotate(${(sway * 0.25).toFixed(2)})`}>
                <line
                  x1={0}
                  y1={0}
                  x2={0}
                  y2={1120 + (idx % 2) * 260}
                  stroke="#030607"
                  strokeWidth={22}
                  strokeDasharray="44 18"
                  strokeLinecap="round"
                />
                <line
                  x1={5}
                  y1={0}
                  x2={5}
                  y2={1120 + (idx % 2) * 260}
                  stroke="#2EE59D"
                  strokeWidth={4}
                  strokeDasharray="44 18"
                  opacity={0.45}
                />
              </g>
            );
          })}
        </g>
      )}
    </g>
  );
};

/* ============================================================================
 * 4. BATTLEWORLD DREAD BACKDROP (1080x1920)
 * ============================================================================ */

export const BattleworldDreadBackdrop: React.FC<{
  frame: number;
  cameraX?: number;
  cameraY?: number;
  horizonY?: number;
}> = ({ frame, cameraX = 0, cameraY = 0, horizonY = 1420 }) => {
  const uid = sanitizeId(useId());
  const far = computeDepthPlaneOffset(cameraX, cameraY, "far");
  const mid = computeDepthPlaneOffset(cameraX, cameraY, "mid");
  const fg = computeDepthPlaneOffset(cameraX, cameraY, "foreground");
  const pulse = 0.72 + 0.28 * Math.sin(frame * 0.14);

  return (
    <g>
      <defs>
        <linearGradient id={`bw-sky-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#051311" />
          <stop offset="48%" stopColor="#141328" />
          <stop offset="76%" stopColor="#3B1A14" />
          <stop offset="100%" stopColor="#060409" />
        </linearGradient>
        <radialGradient id={`bw-glow-${uid}`} cx="42%" cy="48%" r="54%">
          <stop offset="0%" stopColor="#2EE59D" stopOpacity={0.34 * pulse} />
          <stop offset="56%" stopColor="#FFAE42" stopOpacity={0.14} />
          <stop offset="100%" stopColor="#060409" stopOpacity={0} />
        </radialGradient>
        <filter id={`bw-fgblur-${uid}`} x="-15%" y="-15%" width="130%" height="130%">
          <feGaussianBlur stdDeviation={fg.blurPx} />
        </filter>
      </defs>

      <rect x={-220} y={-220} width={1520} height={2360} fill={`url(#bw-sky-${uid})`} />
      <rect x={-220} y={-220} width={1520} height={2360} fill={`url(#bw-glow-${uid})`} />

      <g transform={`translate(${far.x.toFixed(2)} ${far.y.toFixed(2)})`}>
        {/* Spiked obsidian monolith spires + emerald lightning vein */}
        <path
          d={`M -220 ${horizonY} L -60 1120 L 90 1240 L 210 920 L 340 1180 L 460 760 L 585 1190 L 720 960 L 890 1210 L 1080 1020 L 1300 ${horizonY} Z`}
          fill="#0B0E17"
          stroke={NOIR_INK_CONTOUR}
          strokeWidth={5}
        />
        <path
          d="M 460 -160 L 420 260 L 510 520 L 430 820 L 485 1060"
          fill="none"
          stroke="#2EE59D"
          strokeWidth={10}
          opacity={0.48 * pulse}
        />
        <path
          d="M 460 -160 L 420 260 L 510 520 L 430 820 L 485 1060"
          fill="none"
          stroke="#ECFDF5"
          strokeWidth={3}
          opacity={0.78 * pulse}
        />
      </g>

      <g transform={`translate(${mid.x.toFixed(2)} ${mid.y.toFixed(2)})`}>
        <rect x={-220} y={horizonY} width={1520} height={740} fill="#05060A" />
        <line x1={-220} y1={horizonY} x2={1300} y2={horizonY} stroke="#2EE59D" strokeWidth={4} opacity={0.52} />
      </g>

      <g transform={`translate(${fg.x.toFixed(2)} ${fg.y.toFixed(2)})`} filter={`url(#bw-fgblur-${uid})`} opacity={0.86}>
        <polygon points="-240,2140 -240,1220 40,1480 110,2140" fill="#030407" />
        <polygon points="1320,2140 1320,1180 1020,1490 980,2140" fill="#030407" />
      </g>
    </g>
  );
};

/* ============================================================================
 * 5. HOOK MACRO LENS FRACTURE OVERLAY
 * ============================================================================ */

export const SpiderManLensCrackFX: React.FC<{
  frame: number;
  cx?: number;
  cy?: number;
}> = ({ frame, cx = 455, cy = 660 }) => {
  const glow = 0.72 + 0.28 * Math.sin(frame * 0.45);
  return (
    <g transform={`translate(${cx} ${cy})`} pointerEvents="none" opacity={glow}>
      <path
        d="M -210 -86 L -126 -30 L -162 28 L -72 52 M -126 -30 L -64 -76 L -28 -26"
        fill="none"
        stroke="#38E8FF"
        strokeWidth={9}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={0.42}
      />
      <path
        d="M -210 -86 L -126 -30 L -162 28 L -72 52 M -126 -30 L -64 -76 L -28 -26"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth={3.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  );
};
