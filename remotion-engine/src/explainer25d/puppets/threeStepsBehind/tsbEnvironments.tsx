import React, { useId } from "react";
import { WARM_INK } from "../puppetCraft";
import {
  PuddleRipples,
  RainStreaksLayer,
  SoftBokehMotes,
  StreetlampGlowCone,
  WarmSunbeamShafts,
} from "./tsbAtmosphere";
import { TSB_PALETTES, type TsbEnvId, tsbHash, tsbSanitizeId } from "./tsbTypes";

/* ============================================================================
 * tsbEnvironments.tsx — 7 Lush Multi-Plane Storybook Environments
 * Built for <ParallaxPlane depth="bg" | "mid" | "fg"> with >= 260px overscan!
 * Matches IMG_2705 / IMG_2706 mood depth: glowing distant windows, steel bus
 * shelter, cafe sunbeams, velvet photo booth, golden hallway lockers, wet night
 * streetlamps, rushing rain sprint street, and airport glass automatic doors!
 * ============================================================================ */

export interface EnvProps {
  env: TsbEnvId;
  frame: number;
  /** Optional scroll offset for running tracking shots */
  scrollX?: number;
  /** Airport doors slide progress (0 closed .. 1 open) */
  doorOpen?: number;
}

/** Background sky + far silhouettes (`depth="bg"` 0.55x). */
export const TsbEnvBackground: React.FC<EnvProps> = ({ env, frame, scrollX = 0 }) => {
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
      {/* Generous overscan sky rect (-300..1380 x -300..2220) */}
      <rect x={-320} y={-320} width={1720} height={2560} fill={`url(#${gradId})`} />

      {(env === "rainy_bus_stop" || env === "night_bus_stop" || env === "rain_sprint_street") && (
        <g transform={`translate(${(-(scrollX * 0.25) % 600).toFixed(1)} 0)`}>
          {/* Distant pastel city skyline with glowing amber windows */}
          {Array.from({ length: 14 }).map((_, i) => {
            const bw = 130 + (i % 3) * 44;
            const bh = 420 + (i % 4) * 145;
            const bx = -280 + i * 165;
            const by = 1380 - bh;
            return (
              <g key={`bldg-${i}`}>
                <rect x={bx} y={by} width={bw} height={bh} fill={env === "rainy_bus_stop" ? "#455663" : "#1C2338"} opacity={0.85} />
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
          {/* Soft drifting overcast clouds */}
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
          {/* Large glowing arched sunset café window */}
          <rect x={-260} y={-260} width={1600} height={1640} fill={P.wallShade} />
          <path d="M 100 1120 L 100 320 A 440 240 0 0 1 980 320 L 980 1120 Z" fill="#F6CEA1" stroke={WARM_INK} strokeWidth={8} />
          {/* Warm exterior street silhouettes */}
          <rect x={140} y={760} width={180} height={360} fill="#B87E6B" opacity={0.45} />
          <rect x={390} y={690} width={220} height={430} fill="#A36E63" opacity={0.42} />
          <rect x={710} y={780} width={210} height={340} fill="#B87E6B" opacity={0.45} />
          {/* Window mullions */}
          <line x1={540} y1={85} x2={540} y2={1120} stroke="#5B3935" strokeWidth={18} />
          <line x1={100} y1={620} x2={980} y2={620} stroke="#5B3935" strokeWidth={16} />
          <WarmSunbeamShafts frame={frame} opacity={0.28} />
        </g>
      )}

      {env === "photo_booth" && (
        <g>
          {/* Pleated velvet curtain backdrop */}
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
          {/* Warm marquee strip bulbs along top edge */}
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
          {/* Golden-hour window corridor */}
          <rect x={-260} y={-260} width={1600} height={1720} fill="#ABA493" />
          {[140, 440, 740].map((wx, i) => (
            <rect key={`hw-${i}`} x={wx} y={240} width={190} height={360} rx={10} fill="#F9E1AE" stroke={WARM_INK} strokeWidth={6} opacity={0.85} />
          ))}
          <WarmSunbeamShafts frame={frame} originX={60} originY={200} opacity={0.25} />
        </g>
      )}

      {env === "airport_terminal" && (
        <g>
          {/* Warm glowing interior terminal seen through glass */}
          <rect x={-280} y={-280} width={1640} height={1660} fill="#343D56" />
          {/* Warm skylight vault */}
          <rect x={-220} y={140} width={1520} height={1160} fill="#E5C89E" opacity={0.92} />
          {/* Glowing ceiling skylight ribs */}
          {[120, 380, 640, 900].map((rx) => (
            <line key={`sr-${rx}`} x1={rx} y1={140} x2={rx} y2={1300} stroke="#C29F74" strokeWidth={12} opacity={0.45} />
          ))}
          {/* Hanging GATE 6 sign cleanly above door frame bar AND below watermark on zoom! */}
          <rect x={280} y={248} width={520} height={82} rx={12} fill="#253953" stroke={WARM_INK} strokeWidth={6} />
          <text x={540} y={303} textAnchor="middle" fill="#F2C14E" fontFamily="'Montserrat', sans-serif" fontSize={36} fontWeight={900} letterSpacing={3}>
            GATE 6 · 9:05 PM
          </text>
          {/* Distant airplane silhouette outside side window */}
          <path d="M 90 520 L 210 520 L 250 532 L 210 544 L 90 544 L 62 574 L 46 574 L 62 544 L 22 544 L 4 510 L 36 520 Z" fill="#FFF7E4" opacity={0.32} />
        </g>
      )}
    </g>
  );
};

/** Midground architecture, ground plane, furniture & puddles (`depth="mid"` 0.85x). */
export const TsbEnvMidground: React.FC<EnvProps> = ({ env, frame, scrollX = 0, doorOpen = 0 }) => {
  const P = TSB_PALETTES[env];

  return (
    <g>
      {/* Shared lowered horizon ground plane (y >= 1380!) */}
      <rect x={-320} y={1365} width={1720} height={900} fill={P.ground} />
      <line x1={-320} y1={1365} x2={1400} y2={1365} stroke={WARM_INK} strokeWidth={5} />

      {(env === "rainy_bus_stop" || env === "night_bus_stop") && (
        <g>
          {/* Wet sidewalk perspective tiles */}
          {Array.from({ length: 12 }).map((_, i) => (
            <line
              key={`st-${i}`}
              x1={-240 + i * 165}
              y1={1365}
              x2={-420 + i * 215}
              y2={2080}
              stroke={P.groundAccent}
              strokeWidth={4}
              opacity={0.4}
            />
          ))}
          {/* Iconic steel-and-glass bus shelter (shifted right so round BUS sign is 100% unclipped!) */}
          <g transform="translate(175 510)">
            <rect x={0} y={0} width={720} height={855} rx={12} fill={env === "rainy_bus_stop" ? "#8AA5B3" : "#3E4C6C"} opacity={0.34} stroke={WARM_INK} strokeWidth={7} />
            {/* Shelter awning roof */}
            <path d="M -46 -16 L 766 -16 L 750 38 L -30 38 Z" fill={env === "rainy_bus_stop" ? "#3B4B57" : "#222A40"} stroke={WARM_INK} strokeWidth={7} />
            {/* Vertical posts */}
            <rect x={-8} y={38} width={28} height={817} fill="#313C47" stroke={WARM_INK} strokeWidth={5} />
            <rect x={700} y={38} width={28} height={817} fill="#313C47" stroke={WARM_INK} strokeWidth={5} />
            {/* Wooden bench inside shelter */}
            <rect x={100} y={645} width={520} height={34} rx={8} fill="#8B634B" stroke={WARM_INK} strokeWidth={5} />
            <rect x={136} y={679} width={24} height={176} fill="#363842" stroke={WARM_INK} strokeWidth={4.5} />
            <rect x={560} y={679} width={24} height={176} fill="#363842" stroke={WARM_INK} strokeWidth={4.5} />
            {/* Bus Stop round sign — fully visible inside left margin */}
            <rect x={-82} y={70} width={16} height={785} fill="#2F3842" stroke={WARM_INK} strokeWidth={4} />
            <circle cx={-74} cy={46} r={50} fill="#F2C14E" stroke={WARM_INK} strokeWidth={6} />
            <text x={-74} y={55} textAnchor="middle" fill={WARM_INK} fontFamily="'Montserrat', sans-serif" fontSize={23} fontWeight={900}>
              BUS
            </text>
          </g>
          {/* Sidewalk amber lamp post + volumetric cone */}
          <rect x={928} y={248} width={24} height={1118} fill="#242C3D" stroke={WARM_INK} strokeWidth={5} />
          <path d="M 940 264 Q 820 236 742 292" fill="none" stroke="#242C3D" strokeWidth={18} strokeLinecap="round" />
          <StreetlampGlowCone
            x={742}
            y={300}
            floorY={1405}
            color={P.lampGlow}
            opacity={env === "night_bus_stop" ? 0.44 : 0.24}
            frame={frame}
          />
          {/* Wet curb puddle + animated ripples */}
          <ellipse cx={540} cy={1435} rx={360} ry={46} fill={env === "night_bus_stop" ? "#2E4368" : "#6F8B9C"} opacity={0.58} />
          <PuddleRipples
            frame={frame}
            spots={[
              { x: 300, y: 1425, rx: 48, ry: 11, phase: 2 },
              { x: 540, y: 1445, rx: 64, ry: 14, phase: 14 },
              { x: 760, y: 1428, rx: 44, ry: 10, phase: 24 },
            ]}
          />
          <RainStreaksLayer frame={frame} count={env === "night_bus_stop" ? 56 : 42} color={P.rainColor} opacity={0.34} seed={12} />
        </g>
      )}

      {env === "sunny_cafe" && (
        <g>
          {/* Checkered café floor perspective */}
          <rect x={-320} y={1365} width={1720} height={860} fill="#7B5440" />
          {Array.from({ length: 10 }).map((_, i) => (
            <polygon
              key={`cf-${i}`}
              points={`${-260 + i * 160},1365 ${-180 + i * 160},1365 ${-260 + i * 195},1960 ${-360 + i * 195},1960`}
              fill={i % 2 === 0 ? "#8F654E" : "#5D3E2E"}
              opacity={0.45}
            />
          ))}
          {/* Terracotta hanging pendant lamp */}
          <line x1={540} y1={-160} x2={540} y2={350} stroke={WARM_INK} strokeWidth={8} />
          <path d="M 430 430 Q 540 290 650 430 Z" fill="#C46E5A" stroke={WARM_INK} strokeWidth={6} />
          <ellipse cx={540} cy={432} rx={94} ry={18} fill="#FFE8A8" />
          {/* Cozy wooden café booth table */}
          <rect x={120} y={1020} width={840} height={54} rx={14} fill="#9C6949" stroke={WARM_INK} strokeWidth={6} />
          <rect x={516} y={1074} width={48} height={295} fill="#5C3A28" stroke={WARM_INK} strokeWidth={5} />
          {/* Chalk menu board */}
          <rect x={80} y={480} width={220} height={290} rx={8} fill="#3A4240" stroke="#7A543E" strokeWidth={12} />
          <line x1={118} y1={545} x2={256} y2={545} stroke="#EFE6D5" strokeWidth={6} strokeLinecap="round" opacity={0.75} />
          <line x1={118} y1={592} x2={224} y2={592} stroke="#EFE6D5" strokeWidth={5} strokeLinecap="round" opacity={0.55} />
          <line x1={118} y1={639} x2={244} y2={639} stroke="#F2C14E" strokeWidth={5} strokeLinecap="round" opacity={0.75} />
        </g>
      )}

      {env === "photo_booth" && (
        <g>
          {/* Vintage booth chrome frame & flash bulb glow */}
          <rect x={120} y={320} width={840} height={1060} rx={36} fill="none" stroke="#E8D8C0" strokeWidth={24} opacity={0.25} />
          <rect x={440} y={350} width={200} height={74} rx={18} fill="#FFF2CE" stroke={WARM_INK} strokeWidth={5} />
          <rect x={460} y={1080} width={160} height={290} fill="#7B8A94" opacity={0.3} />
          <ellipse cx={540} cy={1380} rx={290} ry={40} fill="#251724" opacity={0.5} />
        </g>
      )}

      {env === "school_hallway" && (
        <g>
          {/* Row of dusty pastel lockers */}
          {Array.from({ length: 6 }).map((_, i) => (
            <g key={`lk-${i}`} transform={`translate(${-80 + i * 212} 420)`}>
              <rect x={0} y={0} width={204} height={945} fill={i % 2 === 0 ? "#6C8391" : "#617886"} stroke={WARM_INK} strokeWidth={5.5} />
              {[48, 72, 96].map((vy) => (
                <line key={vy} x1={46} y1={vy} x2={158} y2={vy} stroke={WARM_INK} strokeWidth={4.5} strokeLinecap="round" opacity={0.58} />
              ))}
              <rect x={162} y={420} width={14} height={52} rx={5} fill="#E0CFAD" stroke={WARM_INK} strokeWidth={3} />
            </g>
          ))}
          {/* Checkered terrazzo floor */}
          <rect x={-320} y={1365} width={1720} height={820} fill="#B8AC97" />
          {Array.from({ length: 10 }).map((_, i) => (
            <polygon
              key={`hz-${i}`}
              points={`${-220 + i * 165},1365 ${-135 + i * 165},1365 ${-240 + i * 210},1960 ${-360 + i * 210},1960`}
              fill="#928775"
              opacity={0.42}
            />
          ))}
        </g>
      )}

      {env === "rain_sprint_street" && (
        <g>
          {/* Rapid scrolling night shop awnings & glowing streetlamps! */}
          <g transform={`translate(${(-(scrollX * 1.1) % 720).toFixed(1)} 0)`}>
            {Array.from({ length: 5 }).map((_, i) => {
              const bx = -260 + i * 720;
              return (
                <g key={`sh-${i}`}>
                  <rect x={bx} y={420} width={620} height={945} fill="#252F47" stroke={WARM_INK} strokeWidth={6} />
                  <rect x={bx + 60} y={760} width={500} height={420} rx={8} fill="#FFE0A6" opacity={0.34} stroke={WARM_INK} strokeWidth={5} />
                  <path d={`M ${bx - 20} 700 L ${bx + 640} 700 L ${bx + 600} 790 L ${bx + 20} 790 Z`} fill="#A95F5C" stroke={WARM_INK} strokeWidth={5} />
                  {/* Lamp post */}
                  <rect x={bx + 662} y={240} width={22} height={1125} fill="#1E2538" stroke={WARM_INK} strokeWidth={4} />
                  <StreetlampGlowCone x={bx + 673} y={260} floorY={1400} color={P.lampGlow} opacity={0.36} frame={frame} showMotes={false} />
                </g>
              );
            })}
          </g>
          <RainStreaksLayer frame={frame} count={68} speed={56} slantDeg={-24} color="#D4ECFF" opacity={0.55} seed={22} />
        </g>
      )}

      {env === "airport_terminal" && (
        <g>
          {/* Interior row of pastel terminal seats */}
          {[160, 380, 600, 820].map((sx, i) => (
            <g key={`seat-${i}`} transform={`translate(${sx} 1020)`}>
              <rect x={-52} y={0} width={104} height={96} rx={14} fill="#506A82" stroke={WARM_INK} strokeWidth={5} />
              <rect x={-58} y={78} width={116} height={30} rx={10} fill="#3E546A" stroke={WARM_INK} strokeWidth={4.5} />
            </g>
          ))}
          {/* Sliding Automatic Glass Doors! */}
          <g>
            {/* Outer aluminum door frame */}
            <rect x={80} y={360} width={920} height={1005} fill="none" stroke="#364252" strokeWidth={24} />
            {/* Left glass door slides left */}
            <g transform={`translate(${(-doorOpen * 390).toFixed(1)} 0)`}>
              <rect x={92} y={372} width={448} height={982} fill="#CBE5F7" opacity={0.22} stroke="#44566B" strokeWidth={12} />
              <rect x={92} y={840} width={448} height={24} fill="#F2C14E" opacity={0.68} />
            </g>
            {/* Right glass door slides right */}
            <g transform={`translate(${(doorOpen * 390).toFixed(1)} 0)`}>
              <rect x={540} y={372} width={448} height={982} fill="#CBE5F7" opacity={0.22} stroke="#44566B" strokeWidth={12} />
              <rect x={540} y={840} width={448} height={24} fill="#F2C14E" opacity={0.68} />
            </g>
            {/* Warm golden interior spill onto wet exterior sidewalk when door slides open! */}
            {doorOpen > 0.05 && (
              <polygon
                points={`${540 - doorOpen * 260},1365 ${540 + doorOpen * 260},1365 ${540 + doorOpen * 520},1920 ${540 - doorOpen * 520},1920`}
                fill="#FFE09C"
                opacity={(doorOpen * 0.34).toFixed(2)}
              />
            )}
          </g>
          <RainStreaksLayer frame={frame} count={48} speed={42} color={P.rainColor} opacity={0.36} seed={9} />
        </g>
      )}
    </g>
  );
};

/** Foreground depth silhouettes, fast rain streaks & bokeh (`depth="fg"` 1.35x). */
export const TsbEnvForeground: React.FC<EnvProps> = ({ env, frame }) => {
  const P = TSB_PALETTES[env];
  if (env === "sunny_cafe") {
    return (
      <g pointerEvents="none">
        {/* Soft blurred foreground fern leaves & warm light motes */}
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
