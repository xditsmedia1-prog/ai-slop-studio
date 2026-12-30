import React, { useId } from "react";
import { WARM_INK } from "../puppetCraft";
import {
  PuddleRipples,
  RainStreaksLayer,
  SoftBokehMotes,
  StreetlampGlowCone,
  WarmSunbeamShafts,
} from "./tsbAtmosphere";
import {
  TSB_PALETTES,
  type TsbAirportMode,
  type TsbEnvId,
  tsbHash,
  tsbSanitizeId,
} from "./tsbTypes";

/* ============================================================================
 * tsbEnvironments.tsx — v2.0 Grounded 3/4 Perspective Storybook Environments
 * - Sidewalk curb seam y=1140 (walk plane y=1245 IN FRONT of bench!).
 * - Unclipped BUS sign at world x=243 (inside [170..910] even at 1.28x zoom!).
 * - School hallway true 1-point corridor perspective (VP=(540,820), floor y=1020).
 * - Photo booth authentic velvet interior + dispenser slot (no floating yellow rect!).
 * - Dedicated TsbCafeTableForeground occlusion layer (rendered AFTER hero puppets!).
 * - Strict airportMode: exterior_looking_in | interior_dry | exterior_awning
 *   (ZERO rain streaks ever fall inside terminal chairs; yellow stripe y=980!).
 * ============================================================================ */

export interface EnvProps {
  env: TsbEnvId;
  frame: number;
  scrollX?: number;
  doorOpen?: number;
  airportMode?: TsbAirportMode;
  hideFgRain?: boolean;
}

/** Background sky + far silhouettes (`depth="bg"` 0.55x). */
export const TsbEnvBackground: React.FC<EnvProps> = ({
  env,
  frame,
  scrollX = 0,
  airportMode = "exterior_looking_in",
}) => {
  const uid = tsbSanitizeId(useId());
  const P = TSB_PALETTES[env];
  const gradId = `tbg-${uid}`;

  return (
    <g>
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={P.skyTop} />
          <stop offset="56%" stopColor={P.skyMid} />
          <stop offset="100%" stopColor={P.skyBottom} />
        </linearGradient>
      </defs>
      <rect x={-320} y={-320} width={1720} height={2560} fill={`url(#${gradId})`} />

      {(env === "rainy_bus_stop" || env === "night_bus_stop" || env === "rain_sprint_street") && (
        <g transform={`translate(${(-(scrollX * 0.25) % 600).toFixed(1)} 0)`}>
          {Array.from({ length: 14 }).map((_, i) => {
            const bw = 132 + (i % 3) * 44;
            const bh = 420 + (i % 4) * 145;
            const bx = -280 + i * 165;
            const by = 1145 - bh;
            return (
              <g key={`bldg-${i}`}>
                <rect x={bx} y={by} width={bw} height={bh + 180} fill={env === "rainy_bus_stop" ? "#455663" : "#1C2338"} opacity={0.86} />
                {Array.from({ length: 6 }).map((__, r) =>
                  [0, 1].map((c) => {
                    const lit = tsbHash(i * 19 + r * 7 + c * 3) > 0.56;
                    if (!lit) return null;
                    return (
                      <rect
                        key={`w-${r}-${c}`}
                        x={bx + 22 + c * 48}
                        y={by + 44 + r * 62}
                        width={26}
                        height={34}
                        rx={3}
                        fill={env === "rainy_bus_stop" ? "#E8D5B0" : "#FFCC7A"}
                        opacity={0.48 + tsbHash(i + r) * 0.3}
                      />
                    );
                  })
                )}
              </g>
            );
          })}
          {[140, 620, 980].map((cx, i) => (
            <ellipse
              key={`cl-${i}`}
              cx={cx + Math.sin(frame * 0.01 + i) * 32}
              cy={240 + i * 85}
              rx={220 + i * 40}
              ry={58}
              fill={env === "rainy_bus_stop" ? "#95ABB8" : "#344166"}
              opacity={0.34}
            />
          ))}
        </g>
      )}

      {env === "sunny_cafe" && (
        <g>
          <rect x={-260} y={-260} width={1600} height={1640} fill={P.wallShade} />
          <path d="M 100 1120 L 100 320 A 440 240 0 0 1 980 320 L 980 1120 Z" fill="#F6CEA1" stroke={WARM_INK} strokeWidth={8} />
          <rect x={140} y={760} width={180} height={360} fill="#B87E6B" opacity={0.45} />
          <rect x={390} y={690} width={220} height={430} fill="#A36E63" opacity={0.42} />
          <rect x={710} y={780} width={210} height={340} fill="#B87E6B" opacity={0.45} />
          <line x1={540} y1={85} x2={540} y2={1120} stroke="#5B3935" strokeWidth={18} />
          <line x1={100} y1={620} x2={980} y2={620} stroke="#5B3935" strokeWidth={16} />
          <WarmSunbeamShafts frame={frame} opacity={0.28} />
        </g>
      )}

      {env === "photo_booth" && (
        <g>
          {Array.from({ length: 16 }).map((_, i) => (
            <rect
              key={`pl-${i}`}
              x={-260 + i * 102}
              y={-260}
              width={102}
              height={2240}
              fill={i % 2 === 0 ? "#6C344D" : "#51263B"}
            />
          ))}
          {Array.from({ length: 9 }).map((_, i) => (
            <circle
              key={`mb-${i}`}
              cx={80 + i * 115}
              cy={265}
              r={18}
              fill="#FFE5A6"
              opacity={0.72 + Math.sin(frame * 0.08 + i) * 0.2}
            />
          ))}
        </g>
      )}

      {env === "school_hallway" && (
        <g>
          {/* Far end hallway wall + sunlit glass exit window centered at VP (540, 820) */}
          <rect x={-260} y={-260} width={1600} height={1580} fill="#C6BBA6" />
          <rect x={360} y={590} width={360} height={430} fill="#D8CFBA" stroke={WARM_INK} strokeWidth={5} />
          {/* Double sunlit school doors */}
          <rect x={420} y={710} width={240} height={310} fill="#F9E3B4" stroke={WARM_INK} strokeWidth={5} />
          <line x1={540} y1={710} x2={540} y2={1020} stroke={WARM_INK} strokeWidth={5} />
          {/* Transom golden window */}
          <rect x={420} y={625} width={240} height={68} rx={4} fill="#FFE9BA" stroke={WARM_INK} strokeWidth={4.5} />
          <WarmSunbeamShafts frame={frame} originX={260} originY={480} opacity={0.22} />
        </g>
      )}

      {env === "airport_terminal" && (
        <g>
          {/* Warm dry interior airport concourse background */}
          <rect x={-280} y={-280} width={1640} height={1660} fill={airportMode === "exterior_awning" ? "#26314A" : "#343D56"} />
          <rect x={-220} y={140} width={1520} height={1160} fill="#E7CAA2" opacity={airportMode === "interior_dry" ? 0.98 : 0.9} />
          {[120, 380, 640, 900].map((rx) => (
            <line key={`sr-${rx}`} x1={rx} y1={140} x2={rx} y2={1300} stroke="#C29F74" strokeWidth={12} opacity={0.42} />
          ))}
          <rect x={280} y={248} width={520} height={82} rx={12} fill="#253953" stroke={WARM_INK} strokeWidth={6} />
          <text x={540} y={303} textAnchor="middle" fill="#F2C14E" fontFamily="'Montserrat', sans-serif" fontSize={36} fontWeight={900} letterSpacing={3}>
            GATE 6 · 9:05 PM
          </text>
          <path d="M 100 520 L 220 520 L 260 532 L 220 544 L 100 544 L 72 574 L 56 574 L 72 544 L 32 544 L 14 510 L 46 520 Z" fill="#FFF7E4" opacity={0.34} />
        </g>
      )}
    </g>
  );
};

/** Midground architecture, perspective sidewalk, bench, lockers & terminal glass (`depth="mid"` 0.85x). */
export const TsbEnvMidground: React.FC<EnvProps> = ({
  env,
  frame,
  scrollX = 0,
  doorOpen = 0,
  airportMode = "exterior_looking_in",
}) => {
  const P = TSB_PALETTES[env];

  return (
    <g>
      {(env === "rainy_bus_stop" || env === "night_bus_stop") && (
        <g>
          {/* Elevated wet sidewalk starting y=1140 so characters walk (y=1245) IN FRONT OF bench (y=1165)! */}
          <rect x={-320} y={1140} width={1720} height={1120} fill={P.ground} />
          <line x1={-320} y1={1140} x2={1400} y2={1140} stroke={WARM_INK} strokeWidth={5} />
          {/* Curb highlight band + receding concrete seams */}
          <rect x={-320} y={1140} width={1720} height={16} fill={P.groundAccent} opacity={0.55} />
          {Array.from({ length: 12 }).map((_, i) => (
            <line
              key={`st-${i}`}
              x1={-220 + i * 160}
              y1={1140}
              x2={-430 + i * 220}
              y2={2080}
              stroke={P.groundAccent}
              strokeWidth={4}
              opacity={0.42}
            />
          ))}

          {/* Steel-and-glass bus shelter (bench seated cleanly at world y=1030..1068, legs y=1165!) */}
          <g transform="translate(195 430)">
            {/* Glass back wall */}
            <rect x={0} y={0} width={690} height={720} rx={12} fill={env === "rainy_bus_stop" ? "#8AA5B3" : "#3E4C6C"} opacity={0.34} stroke={WARM_INK} strokeWidth={7} />
            {/* Shelter awning roof */}
            <path d="M -38 -16 L 728 -16 L 714 38 L -24 38 Z" fill={env === "rainy_bus_stop" ? "#3B4B57" : "#222A40"} stroke={WARM_INK} strokeWidth={7} />
            {/* Shelter support posts */}
            <rect x={-6} y={38} width={26} height={694} fill="#313C47" stroke={WARM_INK} strokeWidth={5} />
            <rect x={670} y={38} width={26} height={694} fill="#313C47" stroke={WARM_INK} strokeWidth={5} />
            {/* Wooden bench backrest + seat plank (world y=1030..1068) + legs (grounded y=1165!) */}
            <rect x={115} y={534} width={460} height={38} rx={7} fill="#7B553E" stroke={WARM_INK} strokeWidth={4.8} />
            <rect x={100} y={600} width={490} height={38} rx={8} fill="#93684E" stroke={WARM_INK} strokeWidth={5} />
            <rect x={140} y={638} width={22} height={97} fill="#363842" stroke={WARM_INK} strokeWidth={4.5} />
            <rect x={528} y={638} width={22} height={97} fill="#363842" stroke={WARM_INK} strokeWidth={4.5} />
            {/* Unclipped BUS sign post moved INWARD to world x=243 (strictly inside [170..910] even at 1.28x!) */}
            <rect x={42} y={76} width={14} height={656} fill="#2F3842" stroke={WARM_INK} strokeWidth={4} />
            <circle cx={49} cy={55} r={44} fill="#F2C14E" stroke={WARM_INK} strokeWidth={6} />
            <text x={49} y={63} textAnchor="middle" fill={WARM_INK} fontFamily="'Montserrat', sans-serif" fontSize={21} fontWeight={900}>
              BUS
            </text>
          </g>

          {/* Sidewalk amber lamp post */}
          <rect x={918} y={248} width={22} height={918} fill="#242C3D" stroke={WARM_INK} strokeWidth={5} />
          <path d="M 928 264 Q 820 236 742 292" fill="none" stroke="#242C3D" strokeWidth={18} strokeLinecap="round" />
          <StreetlampGlowCone
            x={742}
            y={300}
            floorY={1295}
            color={P.lampGlow}
            opacity={env === "night_bus_stop" ? 0.44 : 0.24}
            frame={frame}
          />
          {/* Grounded sidewalk puddles strictly BELOW bench legs (y=1210..1285!) */}
          <ellipse cx={540} cy={1255} rx={360} ry={40} fill={env === "night_bus_stop" ? "#2E4368" : "#6F8B9C"} opacity={0.58} />
          <PuddleRipples
            frame={frame}
            spots={[
              { x: 300, y: 1245, rx: 48, ry: 11, phase: 2 },
              { x: 540, y: 1265, rx: 64, ry: 13, phase: 14 },
              { x: 760, y: 1248, rx: 44, ry: 10, phase: 24 },
            ]}
          />
          <RainStreaksLayer frame={frame} count={env === "night_bus_stop" ? 56 : 42} color={P.rainColor} opacity={0.34} seed={12} />
        </g>
      )}

      {env === "sunny_cafe" && (
        <g>
          <rect x={-320} y={1160} width={1720} height={1100} fill="#7B5440" />
          <line x1={-320} y1={1160} x2={1400} y2={1160} stroke={WARM_INK} strokeWidth={5} />
          {Array.from({ length: 10 }).map((_, i) => (
            <polygon
              key={`cf-${i}`}
              points={`${-260 + i * 160},1160 ${-180 + i * 160},1160 ${-280 + i * 205},1960 ${-380 + i * 205},1960`}
              fill={i % 2 === 0 ? "#8F654E" : "#5D3E2E"}
              opacity={0.45}
            />
          ))}
          {/* Hanging terracotta pendant lamp */}
          <line x1={540} y1={-160} x2={540} y2={350} stroke={WARM_INK} strokeWidth={8} />
          <path d="M 430 430 Q 540 290 650 430 Z" fill="#C46E5A" stroke={WARM_INK} strokeWidth={6} />
          <ellipse cx={540} cy={432} rx={94} ry={18} fill="#FFE8A8" />
          {/* Chalk menu board */}
          <rect x={92} y={480} width={210} height={280} rx={8} fill="#3A4240" stroke="#7A543E" strokeWidth={12} />
          <line x1={126} y1={545} x2={260} y2={545} stroke="#EFE6D5" strokeWidth={6} strokeLinecap="round" opacity={0.75} />
          <line x1={126} y1={592} x2={228} y2={592} stroke="#EFE6D5" strokeWidth={5} strokeLinecap="round" opacity={0.55} />
          <line x1={126} y1={639} x2={248} y2={639} stroke="#F2C14E" strokeWidth={5} strokeLinecap="round" opacity={0.75} />
          {/* Cafe seat backs behind Maya & Leo (table itself lives in TsbCafeTableForeground!) */}
          <rect x={165} y={880} width={190} height={280} rx={24} fill="#5C3A2D" stroke={WARM_INK} strokeWidth={5} />
          <rect x={725} y={880} width={190} height={280} rx={24} fill="#5C3A2D" stroke={WARM_INK} strokeWidth={5} />
        </g>
      )}

      {env === "photo_booth" && (
        <g>
          {/* Authentic booth chrome frame & soft camera aperture + steel dispenser slot (NO floating yellow box!) */}
          <rect x={112} y={310} width={856} height={1060} rx={36} fill="none" stroke="#D8C8B4" strokeWidth={20} opacity={0.28} />
          {/* Soft circular camera lens ring at top back wall */}
          <circle cx={540} cy={460} r={44} fill="#2A1D28" stroke="#DECBB8" strokeWidth={6} opacity={0.62} />
          <circle cx={540} cy={460} r={18} fill="#7CA0B8" opacity={0.45} />
          {/* Brushed steel floor base + side curtain folds */}
          <rect x={-320} y={1220} width={1720} height={900} fill="#362432" />
          <path d="M 100 310 C 138 660 112 960 132 1260 L -260 1260 L -260 310 Z" fill="#461F33" stroke={WARM_INK} strokeWidth={6} opacity={0.88} />
          <path d="M 980 310 C 942 660 968 960 948 1260 L 1340 1260 L 1340 310 Z" fill="#461F33" stroke={WARM_INK} strokeWidth={6} opacity={0.88} />
          {/* Booth stool top */}
          <ellipse cx={540} cy={1265} rx={240} ry={34} fill="#251724" opacity={0.58} />
        </g>
      )}

      {env === "school_hallway" && (
        <g>
          {/* True 1-point corridor perspective! VP = (540, 820), floor starts y = 1020 */}
          {/* Ceiling slab */}
          <polygon points="-320,-260 1400,-260 720,590 360,590" fill="#B5AB99" stroke={WARM_INK} strokeWidth={4} />
          {/* Receding ceiling light fixtures */}
          {[0.18, 0.44, 0.72].map((t, i) => {
            const y = 120 + t * 440;
            const halfW = 195 * (1 - t * 0.56);
            return <rect key={`cl-${i}`} x={540 - halfW} y={y} width={halfW * 2} height={22 * (1 - t * 0.45)} rx={6} fill="#FFF2CA" stroke="#857B6B" strokeWidth={3} opacity={0.88} />;
          })}

          {/* Left receding locker bank */}
          <polygon points="-240,220 360,590 360,1020 -240,1450" fill="#637A89" stroke={WARM_INK} strokeWidth={6} />
          {[0.2, 0.42, 0.62, 0.8].map((t, i) => {
            const lx = -240 + t * 600;
            const topY = 220 + t * 370;
            const botY = 1450 - t * 430;
            return (
              <g key={`ll-${i}`}>
                <line x1={lx} y1={topY} x2={lx} y2={botY} stroke={WARM_INK} strokeWidth={4.5} />
                {/* Handle */}
                <line x1={lx - 20} y1={(topY + botY) * 0.5 - 18} x2={lx - 20} y2={(topY + botY) * 0.5 + 14} stroke="#E4D2AF" strokeWidth={5} strokeLinecap="round" />
              </g>
            );
          })}

          {/* Right receding locker bank */}
          <polygon points="1320,220 720,590 720,1020 1320,1450" fill="#586F7E" stroke={WARM_INK} strokeWidth={6} />
          {[0.2, 0.42, 0.62, 0.8].map((t, i) => {
            const rx = 1320 - t * 600;
            const topY = 220 + t * 370;
            const botY = 1450 - t * 430;
            return (
              <g key={`rl-${i}`}>
                <line x1={rx} y1={topY} x2={rx} y2={botY} stroke={WARM_INK} strokeWidth={4.5} />
                <line x1={rx + 20} y1={(topY + botY) * 0.5 - 18} x2={rx + 20} y2={(topY + botY) * 0.5 + 14} stroke="#E4D2AF" strokeWidth={5} strokeLinecap="round" />
              </g>
            );
          })}

          {/* Receding terrazzo corridor floor (y = 1020 .. 2080) */}
          <polygon points="360,1020 720,1020 1400,1920 -320,1920" fill="#BDB19B" stroke={WARM_INK} strokeWidth={5} />
          <polygon points="0,1920 -320,1920 -320,2240 1400,2240 1400,1920" fill="#BDB19B" />
          {/* Perspective floor grid lines converging to VP (540, 820) */}
          {[-260, -80, 120, 340, 540, 740, 960, 1160, 1340].map((bx, i) => {
            const tx = 540 + (bx - 540) * 0.24;
            return <line key={`fg-${i}`} x1={tx} y1={1020} x2={bx} y2={1920} stroke="#988C79" strokeWidth={3.5} opacity={0.5} />;
          })}
          {[1075, 1145, 1235, 1350].map((fy) => (
            <line key={`fh-${fy}`} x1={-220} y1={fy} x2={1300} y2={fy} stroke="#988C79" strokeWidth={3} opacity={0.36} />
          ))}
        </g>
      )}

      {env === "rain_sprint_street" && (
        <g>
          <rect x={-320} y={1145} width={1720} height={1120} fill={P.ground} />
          <line x1={-320} y1={1145} x2={1400} y2={1145} stroke={WARM_INK} strokeWidth={5} />
          <g transform={`translate(${(-(scrollX * 1.1) % 720).toFixed(1)} 0)`}>
            {Array.from({ length: 5 }).map((_, i) => {
              const bx = -260 + i * 720;
              return (
                <g key={`sh-${i}`}>
                  <rect x={bx} y={390} width={620} height={755} fill="#252F47" stroke={WARM_INK} strokeWidth={6} />
                  <rect x={bx + 60} y={710} width={500} height={360} rx={8} fill="#FFE0A6" opacity={0.34} stroke={WARM_INK} strokeWidth={5} />
                  <path d={`M ${bx - 20} 650 L ${bx + 640} 650 L ${bx + 600} 735 L ${bx + 20} 735 Z`} fill="#A95F5C" stroke={WARM_INK} strokeWidth={5} />
                  <rect x={bx + 662} y={240} width={22} height={905} fill="#1E2538" stroke={WARM_INK} strokeWidth={4} />
                  <StreetlampGlowCone x={bx + 673} y={260} floorY={1295} color={P.lampGlow} opacity={0.36} frame={frame} showMotes={false} />
                </g>
              );
            })}
          </g>
          <RainStreaksLayer frame={frame} count={68} speed={56} slantDeg={-24} color="#D4ECFF" opacity={0.55} seed={22} />
        </g>
      )}

      {env === "airport_terminal" && (
        <g>
          {/* Airport ground plane starting y=1120 (dry terrazzo tile inside / wet sidewalk outside!) */}
          <rect x={-320} y={1120} width={1720} height={1140} fill={airportMode === "interior_dry" ? "#CFC1AA" : "#354053"} />
          <line x1={-320} y1={1120} x2={1400} y2={1120} stroke={WARM_INK} strokeWidth={5} />

          {/* Row of dry Gate 6 terminal chairs (seat top world y=1040..1072, grounded legs y=1145!) */}
          {[160, 380, 600, 820].map((sx, i) => (
            <g key={`seat-${i}`} transform={`translate(${sx} 960)`}>
              <rect x={-52} y={0} width={104} height={92} rx={14} fill="#506A82" stroke={WARM_INK} strokeWidth={5} />
              <rect x={-58} y={76} width={116} height={32} rx={10} fill="#3E546A" stroke={WARM_INK} strokeWidth={4.5} />
              <rect x={-38} y={108} width={14} height={52} fill="#2B3645" stroke={WARM_INK} strokeWidth={3.8} />
              <rect x={24} y={108} width={14} height={52} fill="#2B3645" stroke={WARM_INK} strokeWidth={3.8} />
            </g>
          ))}

          {/* Sliding automatic glass doors (yellow safety stripe lowered to y=980 — NEVER slices Leo's neck!) */}
          <g>
            <rect x={80} y={360} width={920} height={760} fill="none" stroke="#364252" strokeWidth={24} />
            <g transform={`translate(${(-doorOpen * 390).toFixed(1)} 0)`}>
              <rect x={92} y={372} width={448} height={736} fill="#CBE5F7" opacity={0.18} stroke="#44566B" strokeWidth={12} />
              <rect x={92} y={972} width={448} height={20} fill="#F2C14E" opacity={0.76} />
            </g>
            <g transform={`translate(${(doorOpen * 390).toFixed(1)} 0)`}>
              <rect x={540} y={372} width={448} height={736} fill="#CBE5F7" opacity={0.18} stroke="#44566B" strokeWidth={12} />
              <rect x={540} y={972} width={448} height={20} fill="#F2C14E" opacity={0.76} />
            </g>
            {doorOpen > 0.05 && (
              <polygon
                points={`${540 - doorOpen * 260},1120 ${540 + doorOpen * 260},1120 ${540 + doorOpen * 560},1920 ${540 - doorOpen * 560},1920`}
                fill="#FFE09C"
                opacity={(doorOpen * 0.36).toFixed(2)}
              />
            )}
          </g>

          {/* ZERO rain streaks indoors! Rain only appears outside awning */}
          {airportMode === "exterior_awning" && (
            <RainStreaksLayer frame={frame} count={48} speed={44} color={P.rainColor} opacity={0.42} seed={9} />
          )}
        </g>
      )}
    </g>
  );
};

/**
 * True foreground wooden café table occlusion layer (rendered AFTER hero puppets!).
 * Modeled directly on IMG_2706 00:06/00:08 so characters physically sit BEHIND wood
 * and Maya's sliding toast plate rests flat on top of the tabletop!
 */
export const TsbCafeTableForeground: React.FC<{
  closeup?: boolean;
  children?: React.ReactNode;
}> = ({ closeup = false, children }) => {
  const topY = closeup ? 1090 : 978;
  return (
    <g>
      {/* Tabletop top bevel surface (3/4 perspective oak slab!) */}
      <polygon
        points={`48,${topY} 1032,${topY} 1086,${topY + 86} -6,${topY + 86}`}
        fill="#B67C54"
        stroke={WARM_INK}
        strokeWidth={6}
        strokeLinejoin="round"
      />
      {/* Subtle wood grain lines + warm sunset highlight */}
      <line x1={120} y1={topY + 26} x2={960} y2={topY + 26} stroke="#C9926A" strokeWidth={5} strokeLinecap="round" opacity={0.62} />
      <line x1={65} y1={topY + 56} x2={1010} y2={topY + 56} stroke="#9B633F" strokeWidth={4} strokeLinecap="round" opacity={0.45} />
      {/* Thick front table apron masking lower legs cleanly */}
      <rect x={-12} y={topY + 86} width={1104} height={260} fill="#7B4E34" stroke={WARM_INK} strokeWidth={6} />
      <rect x={-12} y={topY + 86} width={1104} height={24} fill="#966141" opacity={0.75} />
      {/* Anything placed ON top of the table (flat toast plate, resting hands) */}
      {children}
    </g>
  );
};

/** Foreground depth silhouettes, fast rain streaks & bokeh (`depth="fg"` 1.35x). */
export const TsbEnvForeground: React.FC<EnvProps> = ({
  env,
  frame,
  airportMode = "exterior_looking_in",
  hideFgRain = false,
}) => {
  const P = TSB_PALETTES[env];
  if (env === "sunny_cafe") {
    return (
      <g pointerEvents="none">
        <path d="M -80 1560 Q 120 1320 260 1520 Q 90 1440 -80 1560 Z" fill="#3E5C45" opacity={0.55} />
        <SoftBokehMotes frame={frame} count={8} colors={["#FFE7B3", "#FFD280"]} opacity={0.28} seed={4} />
      </g>
    );
  }
  if (env === "photo_booth" || env === "school_hallway") {
    return (
      <g pointerEvents="none">
        <rect x={-120} y={-120} width={170} height={2160} fill={env === "photo_booth" ? "#2E1522" : "#3E4A52"} opacity={0.45} />
        <rect x={1030} y={-120} width={170} height={2160} fill={env === "photo_booth" ? "#2E1522" : "#3E4A52"} opacity={0.45} />
        <SoftBokehMotes frame={frame} count={10} colors={["#FFE8B8", "#F7B7B2"]} opacity={0.24} seed={8} />
      </g>
    );
  }
  if (hideFgRain || (env === "airport_terminal" && airportMode === "interior_dry")) {
    return (
      <g pointerEvents="none">
        <SoftBokehMotes frame={frame} count={8} colors={["#FFE1A6", "#BFE0FF"]} opacity={0.2} seed={17} />
      </g>
    );
  }
  return (
    <g pointerEvents="none">
      <RainStreaksLayer
        frame={frame}
        count={env === "rain_sprint_street" ? 32 : 24}
        speed={env === "rain_sprint_street" ? 68 : 52}
        slantDeg={env === "rain_sprint_street" ? -26 : -14}
        color={P.rainColor}
        opacity={0.42}
        strokeWidth={4.2}
        lengthMin={80}
        lengthMax={170}
        seed={31}
      />
      <SoftBokehMotes
        frame={frame}
        count={10}
        colors={env === "airport_terminal" ? ["#FFE1A6", "#BFE0FF"] : ["#FFD280", "#8BB8E8"]}
        opacity={env === "night_bus_stop" || env === "airport_terminal" ? 0.28 : 0.16}
        seed={17}
      />
    </g>
  );
};
