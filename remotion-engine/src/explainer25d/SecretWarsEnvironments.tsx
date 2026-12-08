import React, {useId} from 'react';
import {interpolate, useCurrentFrame} from 'remotion';

const INK = '#0D1015';

export type BattleworldView = 'patchwork_planet' | 'castle_throne' | 'shield_wall' | 'subterranean_cellar';
export type EpilogueView = 'latveria_dawn' | 'mcu_blueprint';

/**
 * 1A. Bleeding crimson sky with a colossal second Earth hanging low above clouds,
 * drifting slowly closer over progress (0..1).
 */
export const CrimsonIncursionSkyBackdrop: React.FC<{
  progress?: number;
}> = ({progress = 0.4}) => {
  const uid = useId().replace(/:/g, '');
  const frame = useCurrentFrame();
  const p = Math.max(0, Math.min(1, progress));
  const earthScale = interpolate(p, [0, 1], [0.88, 1.16]);
  const earthY = interpolate(p, [0, 1], [190, 290]);
  const cloudShift = (frame * 0.45) % 380;

  return (
    <g>
      <defs>
        <linearGradient id={`incSky-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1B0509" />
          <stop offset="52%" stopColor="#63121E" />
          <stop offset="100%" stopColor="#26080E" />
        </linearGradient>
        <radialGradient id={`earthGlow-${uid}`} cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor="#FB7185" stopOpacity="0.48" />
          <stop offset="65%" stopColor="#E11D48" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`earthClip-${uid}`}>
          <circle cx={0} cy={0} r={240} />
        </clipPath>
      </defs>

      <rect width={1920} height={1080} fill={`url(#incSky-${uid})`} />

      {/* Colossal Second Earth Looming Above the Horizon */}
      <g transform={`translate(960, ${earthY}) scale(${earthScale})`}>
        <circle cx={0} cy={0} r={355} fill={`url(#earthGlow-${uid})`} />
        <circle cx={0} cy={0} r={240} fill="#1E293B" stroke="#FCA5A5" strokeWidth={3.5} opacity={0.92} />
        <g clipPath={`url(#earthClip-${uid})`}>
          <path d="M -210 -80 Q -90 -130 -30 -35 Q 20 30 -70 110 L -210 140 Z" fill="#3B1D2A" />
          <path d="M 45 -150 Q 170 -105 215 -10 Q 130 90 55 40 Z" fill="#4C1D24" />
          <path d="M -180 60 Q -20 35 160 95 L 180 210 L -190 210 Z" fill="#2A1219" />
          <circle cx={0} cy={0} r={240} fill="rgba(239, 68, 68, 0.24)" />
        </g>
        <path
          d="M -226 -46 A 240 240 0 0 1 226 -46"
          fill="none"
          stroke="#FECACA"
          strokeWidth={5}
          opacity={0.55}
        />
      </g>

      {/* Atmospheric Crimson Cloud Strata */}
      <g opacity={0.72}>
        {[-1, 0, 1, 2, 3, 4].map((idx) => {
          const cx = idx * 420 - cloudShift;
          const cy = 620 + (idx % 2) * 32;
          return (
            <ellipse key={idx} cx={cx} cy={cy} rx={320} ry={66} fill="#3B0D16" />
          );
        })}
      </g>
    </g>
  );
};

/**
 * 1B. Silhouetted jungle ridge & Wakandan golden towers (designed for Stage25DPro midground slot).
 */
export const WakandaSpireMidground: React.FC<{rimColor?: string}> = ({rimColor = '#F43F5E'}) => (
  <g>
    {/* Distant Jungle Ridge */}
    <path
      d="M 0 1080 L 0 740 L 180 690 L 360 725 L 540 675 L 740 730 L 960 695 L 1180 730 L 1380 670 L 1580 720 L 1760 680 L 1920 715 L 1920 1080 Z"
      fill="#130912"
      stroke={INK}
      strokeWidth={4}
    />
    {/* Iconic Wakandan Citadel Spires */}
    {[340, 620, 1310, 1580].map((tx, idx) => {
      const h = idx === 1 || idx === 2 ? 320 : 250;
      const topY = 760 - h;
      return (
        <g key={tx}>
          <polygon
            points={`${tx - 46},780 ${tx - 24},${topY} ${tx},${topY - 44} ${tx + 24},${topY} ${tx + 46},780`}
            fill="#1A101D"
            stroke={INK}
            strokeWidth={4.5}
          />
          <line x1={tx} y1={topY - 40} x2={tx} y2={760} stroke={rimColor} strokeWidth={2.5} opacity={0.55} />
          <rect x={tx - 10} y={topY + 34} width={20} height={8} rx={2} fill="#FACC15" opacity={0.75} />
          <rect x={tx - 14} y={topY + 64} width={28} height={8} rx={2} fill="#FACC15" opacity={0.55} />
        </g>
      );
    })}
    {/* Ground Stone Terrace */}
    <rect x={0} y={810} width={1920} height={270} fill="#0F0911" stroke={INK} strokeWidth={5} />
  </g>
);

/**
 * 2. Illuminati War Room: Obsidian subterranean chamber with architectural ribs, circular briefing table,
 * animated holographic dual-Earth collision wireframe, and glowing red detonator pedestal.
 */
export const IlluminatiWarRoomEnv: React.FC<{
  collisionProgress?: number;
  showDetonator?: boolean;
}> = ({collisionProgress = 0.55, showDetonator = true}) => {
  const uid = useId().replace(/:/g, '');
  const frame = useCurrentFrame();
  const holoPulse = 0.72 + Math.sin(frame * 0.16) * 0.25;
  const collideGap = interpolate(Math.max(0, Math.min(1, collisionProgress)), [0, 1], [150, 22]);

  return (
    <g>
      <defs>
        <radialGradient id={`warGlow-${uid}`} cx="50%" cy="48%" r="55%">
          <stop offset="0%" stopColor="#1E293B" />
          <stop offset="62%" stopColor="#0D131D" />
          <stop offset="100%" stopColor="#070A0F" />
        </radialGradient>
      </defs>
      <rect width={1920} height={1080} fill={`url(#warGlow-${uid})`} />

      {/* Architectural Subterranean Ribs */}
      {[160, 440, 740, 1180, 1480, 1760].map((rx) => (
        <g key={rx}>
          <rect x={rx - 30} y={0} width={60} height={820} fill="#141C27" stroke={INK} strokeWidth={5} />
          <line x1={rx - 14} y1={40} x2={rx - 14} y2={780} stroke="#334155" strokeWidth={2.5} opacity={0.5} />
        </g>
      ))}
      <rect x={0} y={810} width={1920} height={270} fill="#0F1620" stroke={INK} strokeWidth={5} />

      {/* Circular Obsidian Briefing Table */}
      <g transform="translate(960, 720)">
        <ellipse cx={0} cy={46} rx={440} ry={96} fill="#111827" stroke={INK} strokeWidth={6} />
        <ellipse cx={0} cy={30} rx={420} ry={82} fill="#1E293B" stroke="#38BDF8" strokeWidth={3} opacity={0.85} />
        <ellipse cx={0} cy={30} rx={290} ry={52} fill="#0B111A" stroke="#0EA5E9" strokeWidth={2} />

        {/* Animated Holographic Dual-Earth Collision Wireframe */}
        <g transform="translate(0, -140)" opacity={holoPulse}>
          <ellipse cx={0} cy={148} rx={220} ry={34} fill="rgba(56,189,248,0.16)" />
          <g transform={`translate(${-collideGap}, 0)`}>
            <circle cx={0} cy={0} r={74} fill="rgba(56, 189, 248, 0.14)" stroke="#38BDF8" strokeWidth={3} />
            <ellipse cx={0} cy={0} rx={74} ry={24} fill="none" stroke="#38BDF8" strokeWidth={1.8} />
            <ellipse cx={0} cy={0} rx={28} ry={74} fill="none" stroke="#38BDF8" strokeWidth={1.8} />
          </g>
          <g transform={`translate(${collideGap}, 0)`}>
            <circle cx={0} cy={0} r={74} fill="rgba(239, 68, 68, 0.18)" stroke="#EF4444" strokeWidth={3} />
            <ellipse cx={0} cy={0} rx={74} ry={24} fill="none" stroke="#EF4444" strokeWidth={1.8} />
            <ellipse cx={0} cy={0} rx={28} ry={74} fill="none" stroke="#EF4444" strokeWidth={1.8} />
          </g>
          <circle cx={0} cy={0} r={22 + Math.sin(frame * 0.25) * 6} fill="rgba(250, 204, 21, 0.55)" />
        </g>

        {/* Glowing Red Antimatter Detonator Pedestal */}
        {showDetonator && (
          <g transform="translate(0, 12)">
            <rect x={-36} y={-24} width={72} height={38} rx={6} fill="#334155" stroke={INK} strokeWidth={4} />
            <circle cx={0} cy={-26} r={14} fill="#EF4444" stroke="#FCA5A5" strokeWidth={2.5} />
            <circle cx={0} cy={-26} r={28} fill="rgba(239, 68, 68, 0.35)" opacity={holoPulse} />
          </g>
        )}
      </g>
    </g>
  );
};

/**
 * 3. Infinity Gauntlet Shatter Prop: 6 glowing Infinity Stones pushing back a red horizon,
 * then 5 stones shatter into jagged shards while the green Time Stone blinks out.
 */
export const InfinityGauntletShatterProp: React.FC<{
  shatterProgress: number;
  x?: number;
  y?: number;
  scale?: number;
}> = ({shatterProgress, x = 960, y = 560, scale = 1}) => {
  const frame = useCurrentFrame();
  const s = Math.max(0, Math.min(1, shatterProgress));
  const pushWave = Math.sin(frame * 0.2) * 8;
  const timeBlink = s < 0.72 ? 1 : Math.max(0, 1 - (s - 0.72) / 0.28);

  const gems = [
    {cx: -78, cy: -88, color: '#3B82F6', label: 'SPACE'},
    {cx: -26, cy: -98, color: '#A855F7', label: 'POWER'},
    {cx: 28, cy: -96, color: '#EF4444', label: 'REALITY'},
    {cx: 78, cy: -82, color: '#F59E0B', label: 'SOUL'},
    {cx: 0, cy: -34, color: '#FACC15', label: 'MIND'},
    {cx: -92, cy: -22, color: '#10B981', label: 'TIME'},
  ];

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* Energy Push Ring Holding Back Red Incursion Wave */}
      <circle
        cx={0}
        cy={-60}
        r={220 + pushWave}
        fill="none"
        stroke={s > 0.45 ? '#EF4444' : '#FDE047'}
        strokeWidth={6}
        strokeDasharray="24 12"
        opacity={Math.max(0.18, 0.85 - s * 0.6)}
      />

      {/* Massive Gauntlet Forearm & Knuckles */}
      <path d="M -88 180 L -102 12 L 102 12 L 88 180 Z" fill="#B4842B" stroke={INK} strokeWidth={6} />
      <path d="M -100 12 L -106 -110 C -106 -144 106 -144 106 -110 L 100 12 Z" fill="#D4A33E" stroke={INK} strokeWidth={6} />
      {[-74, -26, 24, 72].map((fx) => (
        <rect key={fx} x={fx - 18} y={-196} width={36} height={86} rx={12} fill="#E5B952" stroke={INK} strokeWidth={5} />
      ))}

      {/* 6 Gems (5 Shatter Into Shards, Green Time Stone Blinks Out) */}
      {gems.map((g, idx) => {
        const isTime = idx === 5;
        const intact = isTime ? timeBlink : Math.max(0, 1 - s * 1.8);
        return (
          <g key={g.label} transform={`translate(${g.cx}, ${g.cy})`}>
            <circle cx={0} cy={0} r={idx === 4 ? 22 : 14} fill="#3F2D0F" stroke={INK} strokeWidth={3.5} />
            {intact > 0.05 && (
              <g opacity={intact}>
                <circle cx={0} cy={0} r={(idx === 4 ? 34 : 24) + Math.sin(frame * 0.25 + idx) * 3} fill={g.color} opacity={0.38} />
                <circle cx={0} cy={0} r={idx === 4 ? 19 : 11} fill={g.color} stroke="#FFFFFF" strokeWidth={2} />
              </g>
            )}
            {!isTime && s > 0.12 && (
              <g opacity={Math.sin(Math.min(1, s) * Math.PI)}>
                {[0, 1, 2, 3].map((k) => {
                  const ang = ((k * 85 + idx * 30) * Math.PI) / 180;
                  const dist = s * (55 + k * 14);
                  return (
                    <polygon
                      key={k}
                      points="-6,-4 7,-2 4,7 -5,5"
                      fill={g.color}
                      stroke="#FFFFFF"
                      strokeWidth={1.2}
                      transform={`translate(${Math.cos(ang) * dist}, ${Math.sin(ang) * dist}) rotate(${s * 180 + k * 40})`}
                    />
                  );
                })}
              </g>
            )}
          </g>
        );
      })}
    </g>
  );
};

/**
 * 4. Library of Worlds: Endless white-and-emerald geometric citadel vault with dense receding
 * golden Molecule Man spheres + rotating fractured clock gears.
 */
export const LibraryOfWorldsEnv: React.FC<{localFrame?: number}> = ({localFrame}) => {
  const uid = useId().replace(/:/g, '');
  const f = localFrame ?? useCurrentFrame();

  return (
    <g>
      <defs>
        <linearGradient id={`libBg-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0C1F1A" />
          <stop offset="52%" stopColor="#14332B" />
          <stop offset="100%" stopColor="#071210" />
        </linearGradient>
      </defs>
      <rect width={1920} height={1080} fill={`url(#libBg-${uid})`} />

      {/* Perspective Alabaster-Emerald Geometric Pillars */}
      {[120, 320, 560, 1360, 1600, 1800].map((px, i) => {
        const w = i === 0 || i === 5 ? 76 : i === 1 || i === 4 ? 52 : 34;
        return (
          <g key={px}>
            <rect x={px - w / 2} y={0} width={w} height={1080} fill="#E2E8F0" stroke={INK} strokeWidth={4} opacity={0.22 + (w / 76) * 0.25} />
            <line x1={px} y1={0} x2={px} y2={1080} stroke="#10B981" strokeWidth={2.5} opacity={0.45} />
          </g>
        );
      })}

      {/* Rotating Fractured Clock Gears Behind Center */}
      {[
        {cx: 960, cy: 460, r: 230, teeth: 16, spd: 0.25},
        {cx: 660, cy: 420, r: 135, teeth: 12, spd: -0.4},
        {cx: 1260, cy: 420, r: 135, teeth: 12, spd: 0.4},
      ].map((g, gi) => (
        <g key={gi} transform={`translate(${g.cx}, ${g.cy}) rotate(${f * g.spd})`} opacity={0.32}>
          <circle cx={0} cy={0} r={g.r} fill="none" stroke="#34D399" strokeWidth={6} strokeDasharray="24 14" />
          <circle cx={0} cy={0} r={g.r * 0.72} fill="none" stroke="#A7F3D0" strokeWidth={3} />
          {Array.from({length: g.teeth}).map((_, ti) => {
            const ang = (ti / g.teeth) * Math.PI * 2;
            return (
              <line
                key={ti}
                x1={Math.cos(ang) * (g.r - 12)}
                y1={Math.sin(ang) * (g.r - 12)}
                x2={Math.cos(ang) * (g.r + 18)}
                y2={Math.sin(ang) * (g.r + 18)}
                stroke="#10B981"
                strokeWidth={7}
              />
            );
          })}
        </g>
      ))}

      {/* Receding Perspective Array of Pulsing Golden Molecule Man Spheres */}
      {Array.from({length: 7}).map((_, row) => {
        const t = row / 6;
        const yPos = 290 + t * 380;
        const rSphere = 6 + t * 14;
        const count = 18;
        const span = 620 + t * 1160;
        return Array.from({length: count}).map((__, col) => {
          const sx = 960 - span / 2 + (col / (count - 1)) * span;
          const pulse = 0.42 + Math.sin(f * 0.1 + row * 1.3 + col * 0.7) * 0.28;
          return (
            <circle
              key={`${row}-${col}`}
              cx={sx}
              cy={yPos}
              r={rSphere}
              fill="#FACC15"
              stroke="#FEF08A"
              strokeWidth={1}
              opacity={pulse}
            />
          );
        });
      })}

      {/* Vault Floor Plane */}
      <rect x={0} y={820} width={1920} height={260} fill="#0B1C17" stroke="#10B981" strokeWidth={3} />
    </g>
  );
};

/**
 * 5. Manhattan Final Incursion: Crumbling NYC skyline silhouettes under burning red horizon,
 * colossal smoking S.H.I.E.L.D. Helicarrier descending behind buildings, and flanking upward anti-gravity debris.
 */
export const ManhattanFinalIncursionEnv: React.FC<{progress?: number}> = ({progress = 0.5}) => {
  const uid = useId().replace(/:/g, '');
  const frame = useCurrentFrame();
  const p = Math.max(0, Math.min(1, progress));
  const carrierY = interpolate(p, [0, 1], [230, 390]);

  return (
    <g>
      <defs>
        <linearGradient id={`nycSky-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1B080C" />
          <stop offset="58%" stopColor="#7F1D1D" />
          <stop offset="100%" stopColor="#2D0C12" />
        </linearGradient>
      </defs>
      <rect width={1920} height={1080} fill={`url(#nycSky-${uid})`} />

      {/* Colossal Descending S.H.I.E.L.D. Helicarrier */}
      <g transform={`translate(960, ${carrierY}) rotate(-6)`} opacity={0.86}>
        <polygon points="-420,0 380,-24 440,18 350,48 -390,40" fill="#1E293B" stroke={INK} strokeWidth={5} />
        <rect x={-160} y={-44} width={220} height={36} fill="#334155" stroke={INK} strokeWidth={4} />
        {[-290, 220].map((tx, idx) => (
          <g key={idx}>
            <ellipse cx={tx} cy={22} rx={68} ry={22} fill="#0F172A" stroke="#EF4444" strokeWidth={3} />
            <path
              d={`M ${tx} 10 Q ${tx - 40} -90 ${tx - 90} -210`}
              fill="none"
              stroke="rgba(148,163,184,0.35)"
              strokeWidth={28}
              strokeLinecap="round"
            />
          </g>
        ))}
      </g>

      {/* Crumbling NYC Skyline Silhouettes */}
      <path
        d="M 0 1080 L 0 640 L 110 640 L 130 470 L 210 490 L 235 660 L 340 660 L 370 410 L 450 430 L 470 670 L 610 670 L 635 520 L 720 550 L 745 710 L 1180 710 L 1220 490 L 1310 510 L 1340 680 L 1480 680 L 1510 380 L 1590 420 L 1615 650 L 1760 650 L 1790 510 L 1880 530 L 1920 670 L 1920 1080 Z"
        fill="#130E14"
        stroke={INK}
        strokeWidth={5}
      />
      <rect x={0} y={820} width={1920} height={260} fill="#181116" stroke={INK} strokeWidth={5} />

      {/* Upward-Drifting Anti-Gravity Debris (Strictly Outer Flanking Lanes, Clear of Center Faces) */}
      {[120, 230, 310, 1610, 1710, 1820].map((dx, i) => {
        const dy = 840 - ((frame * (1.8 + (i % 3) * 0.5) + i * 110) % 520);
        return (
          <polygon
            key={i}
            points="-18,-10 16,-14 22,12 -14,16"
            fill="#334155"
            stroke="#EF4444"
            strokeWidth={2}
            transform={`translate(${dx}, ${dy}) rotate(${frame * 1.4 + i * 45})`}
            opacity={0.78}
          />
        );
      })}
    </g>
  );
};

/**
 * 6. Life Raft Sequence: Sleek white-and-cobalt armored ark launching through crimson clouds,
 * then splitting cleanly into forward hull + tumbling rear compartment with cracking viewport & white fire.
 */
export const LifeRaftSequenceEnv: React.FC<{
  splitProgress?: number;
}> = ({splitProgress = 0.6}) => {
  const uid = useId().replace(/:/g, '');
  const frame = useCurrentFrame();
  const sp = Math.max(0, Math.min(1, splitProgress));
  const splitSep = interpolate(sp, [0.25, 1], [0, 230], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const rearSpin = interpolate(sp, [0.25, 1], [0, 38], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const fireGlow = interpolate(sp, [0.3, 0.85], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  return (
    <g>
      <defs>
        <linearGradient id={`raftSky-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#090D16" />
          <stop offset="60%" stopColor="#3B0D16" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>
      </defs>
      <rect width={1920} height={1080} fill={`url(#raftSky-${uid})`} />

      {/* Crimson Speed Streaks */}
      {[220, 460, 740, 1180, 1460, 1710].map((sx, idx) => {
        const sy = (frame * 8 + idx * 180) % 1180 - 60;
        return <line key={idx} x1={sx} y1={sy} x2={sx} y2={sy + 140} stroke="#F87171" strokeWidth={3} opacity={0.35} />;
      })}

      {/* Blinding White Fire Flooding the Hull Tear */}
      {fireGlow > 0.04 && (
        <ellipse
          cx={960}
          cy={540}
          rx={180 + splitSep * 0.9}
          ry={260 + splitSep * 0.4}
          fill="#FFFFFF"
          opacity={fireGlow * 0.72}
        />
      )}

      {/* Forward White-and-Cobalt Hull */}
      <g transform={`translate(${960 - splitSep}, ${520 - splitSep * 0.3}) rotate(${-sp * 6})`}>
        <polygon points="-140,-210 140,-210 185,120 -185,120" fill="#F8FAFC" stroke={INK} strokeWidth={6} />
        <polygon points="-105,-190 105,-190 135,105 -135,105" fill="#1D4ED8" opacity={0.85} />
        {/* Cracking Glass Viewport */}
        <rect x={-72} y={-110} width={144} height={82} rx={12} fill="#0F172A" stroke="#38BDF8" strokeWidth={4} />
        {sp > 0.2 && (
          <path d="M -50 -96 L -12 -64 L -32 -42 M 18 -102 L 42 -58 L 20 -36" fill="none" stroke="#E0F2FE" strokeWidth={3} />
        )}
      </g>

      {/* Tumbling Rear Compartment Breaking Away */}
      <g transform={`translate(${960 + splitSep * 1.1}, ${620 + splitSep * 0.5}) rotate(${rearSpin})`}>
        <polygon points="-155,-70 155,-70 130,130 -130,130" fill="#CBD5E1" stroke={INK} strokeWidth={6} />
        <rect x={-90} y={-20} width={180} height={64} rx={8} fill="#1E3A8A" stroke={INK} strokeWidth={4} />
        <polygon points="-80,130 -30,130 -55,210" fill="#60A5FA" opacity={0.8} />
        <polygon points="30,130 80,130 55,210" fill="#60A5FA" opacity={0.8} />
      </g>
    </g>
  );
};

/**
 * 7. Ivory Void: Blinding ivory void laced with jagged violet-black reality cracks & cosmic arcs.
 */
export const IvoryVoidEnv: React.FC = () => {
  const uid = useId().replace(/:/g, '');
  const frame = useCurrentFrame();
  const arcPulse = 0.55 + Math.abs(Math.sin(frame * 0.25)) * 0.45;

  return (
    <g>
      <defs>
        <radialGradient id={`ivoryBg-${uid}`} cx="50%" cy="46%" r="65%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="58%" stopColor="#E5E7EB" />
          <stop offset="100%" stopColor="#CBD5E1" />
        </radialGradient>
      </defs>
      <rect width={1920} height={1080} fill={`url(#ivoryBg-${uid})`} />

      {/* Jagged Violet-Black Reality Cracks (Outer Flanking Sky Lanes, Clear of Center Faces & HUDs) */}
      {[
        'M 70 230 L 210 340 L 160 470 L 260 630',
        'M 1850 180 L 1690 310 L 1760 460 L 1650 640',
        'M 640 40 L 720 130 L 680 210',
      ].map((d, idx) => (
        <g key={idx} opacity={0.82}>
          <path d={d} fill="none" stroke="#1E102E" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
          <path d={d} fill="none" stroke="#9333EA" strokeWidth={3.5} opacity={arcPulse} />
        </g>
      ))}
    </g>
  );
};

/**
 * 8. Battleworld Environments: 'patchwork_planet' | 'castle_throne' | 'shield_wall' | 'subterranean_cellar'.
 */
export const BattleworldEnv: React.FC<{
  view: BattleworldView;
}> = ({view}) => {
  const uid = useId().replace(/:/g, '');
  const frame = useCurrentFrame();

  if (view === 'patchwork_planet') {
    const thorShift = Math.sin(frame * 0.05) * 26;
    return (
      <g>
        <defs>
          <radialGradient id={`bwSun-${uid}`} cx="50%" cy="22%" r="62%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="45%" stopColor="#E2E8F0" />
            <stop offset="100%" stopColor="#94A3B8" />
          </radialGradient>
        </defs>
        <rect width={1920} height={1080} fill={`url(#bwSun-${uid})`} />
        <circle cx={960} cy={220} r={96} fill="#FFFFFF" opacity={0.92} />

        {/* Sweeping Patchwork Domains */}
        <g transform="translate(960, 660)">
          <ellipse cx={0} cy={120} rx={820} ry={340} fill="#1E293B" stroke={INK} strokeWidth={7} />
          {/* Snowy Doomgard Peaks (Left) */}
          <path d="M -740 80 L -560 -90 L -420 20 L -280 -110 L -140 80 Z" fill="#F8FAFC" stroke={INK} strokeWidth={5} />
          {/* Wakandan Spires (Center-Left) */}
          <path d="M -260 120 L -180 0 L -80 40 L 0 -30 L 80 120 Z" fill="#1E1B4B" stroke="#10B981" strokeWidth={4} />
          {/* Sentinel Desert & Red Mesa (Right) */}
          <path d="M 120 110 L 310 -40 L 520 10 L 720 110 Z" fill="#7C2D12" stroke={INK} strokeWidth={5} />
          {/* Southern Shield Wall Arc */}
          <path d="M -690 220 Q 0 110 690 220 L 650 280 Q 0 170 -650 280 Z" fill="#334155" stroke="#10B981" strokeWidth={5} />
        </g>

        {/* Flying Thor Corps Silhouettes */}
        {[460, 680, 1240, 1460].map((tx, idx) => (
          <g key={tx} transform={`translate(${tx + thorShift}, ${260 + (idx % 2) * 58}) scale(0.55)`}>
            <polygon points="-24,18 0,-28 24,18 0,6" fill="#0F172A" />
            <line x1={0} y1={-28} x2={0} y2={-48} stroke="#38BDF8" strokeWidth={4} />
          </g>
        ))}
      </g>
    );
  }

  if (view === 'castle_throne') {
    return (
      <g>
        <defs>
          <linearGradient id={`whiteHall-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F1F5F9" />
            <stop offset="65%" stopColor="#CBD5E1" />
            <stop offset="100%" stopColor="#94A3B8" />
          </linearGradient>
        </defs>
        <rect width={1920} height={1080} fill={`url(#whiteHall-${uid})`} />

        {/* Tall Emerald-Tinted Lancet Windows */}
        {[340, 960, 1580].map((wx) => (
          <g key={wx}>
            <path
              d={`M ${wx - 110} 760 L ${wx - 110} 250 Q ${wx} 80 ${wx + 110} 250 L ${wx + 110} 760 Z`}
              fill="rgba(16, 185, 129, 0.22)"
              stroke="#64748B"
              strokeWidth={10}
            />
            <line x1={wx} y1={165} x2={wx} y2={760} stroke="#64748B" strokeWidth={5} />
          </g>
        ))}

        {/* Alabaster Marble Columns */}
        {[120, 620, 1300, 1800].map((px) => (
          <g key={px}>
            <rect x={px - 44} y={0} width={88} height={900} fill="#F8FAFC" stroke={INK} strokeWidth={5} />
            <rect x={px - 18} y={0} width={16} height={900} fill="#E2E8F0" />
          </g>
        ))}

        {/* Raised Dais & Marble Throne */}
        <rect x={0} y={840} width={1920} height={240} fill="#CBD5E1" stroke={INK} strokeWidth={5} />
        <rect x={540} y={760} width={840} height={84} fill="#E2E8F0" stroke={INK} strokeWidth={5} />
        <g transform="translate(960, 600)">
          <path d="M -112 160 L -128 -150 L -62 -214 L 0 -164 L 62 -214 L 128 -150 L 112 160 Z" fill="#F8FAFC" stroke={INK} strokeWidth={6} />
          <path d="M -82 135 L -92 -120 L 0 -156 L 92 -120 L 82 135 Z" fill="#065F46" stroke="#EAB308" strokeWidth={4.5} />
        </g>
      </g>
    );
  }

  if (view === 'shield_wall') {
    const eyeBlink = 0.6 + Math.sin(frame * 0.2) * 0.35;
    return (
      <g>
        <rect width={1920} height={1080} fill="#1E293B" />
        {/* Towering Fortified Stone & Steel Shield Wall Rampart */}
        <polygon points="0,280 1920,280 1920,600 0,600" fill="#334155" stroke={INK} strokeWidth={6} />
        {[180, 540, 960, 1380, 1740].map((bx) => (
          <rect key={bx} x={bx - 70} y={240} width={140} height={360} fill="#475569" stroke={INK} strokeWidth={5} />
        ))}
        <rect x={0} y={580} width={1920} height={18} fill="#10B981" opacity={0.45} />

        {/* Distant Horde Trench Beyond Lower Parapet (Above Solid Foreground Stone Floor) */}
        <rect x={0} y={600} width={1920} height={185} fill="#0F172A" />
        {Array.from({length: 12}).map((_, idx) => {
          const ex = 150 + idx * 145;
          const ey = 670 + (idx % 3) * 28;
          const col = idx % 2 === 0 ? '#EF4444' : '#22C55E';
          return (
            <g key={idx} opacity={eyeBlink * 0.72}>
              <path d={`M ${ex - 24} 785 L ${ex - 16} ${ey - 12} L ${ex + 16} ${ey - 12} L ${ex + 24} 785 Z`} fill="#070B12" />
              <circle cx={ex - 7} cy={ey} r={4} fill={col} />
              <circle cx={ex + 7} cy={ey} r={4} fill={col} />
            </g>
          );
        })}

        {/* Solid Foreground Stone Courtyard for Grounded Combat */}
        <rect x={0} y={785} width={1920} height={295} fill="#192230" stroke={INK} strokeWidth={6} />
      </g>
    );
  }

  // 'subterranean_cellar'
  const shaftGlow = 0.72 + Math.sin(frame * 0.14) * 0.22;
  return (
    <g>
      <rect width={1920} height={1080} fill="#05070A" />
      <rect x={0} y={840} width={1920} height={240} fill="#0A0E14" stroke="#1E293B" strokeWidth={4} />
      {/* Single Vertical Overhead Spotlight Shaft */}
      <polygon points="820,0 1100,0 1290,940 630,940" fill="rgba(226, 232, 240, 0.10)" opacity={shaftGlow} />
      {/* Thin Glowing Emerald Power Filaments Rising Into the Ceiling */}
      {[-84, -36, 0, 36, 84].map((fx, idx) => (
        <line
          key={fx}
          x1={960 + fx}
          y1={640}
          x2={960 + fx * 0.65}
          y2={0}
          stroke="#10B981"
          strokeWidth={idx === 2 ? 4 : 2.5}
          strokeDasharray="18 10"
          opacity={0.78}
        />
      ))}
    </g>
  );
};

/**
 * 9. Epilogue Balcony & MCU Blueprint Pillars:
 * 'latveria_dawn' = sunrise sky over Latverian alpine peaks + stone castle balcony railing.
 * 'mcu_blueprint' = three sleek dark-slate dossier monoliths rising for the 3-act MCU heist blueprint.
 */
export const EpilogueBalconyAndPillarsEnv: React.FC<{
  view: EpilogueView;
  revealProgress?: number;
}> = ({view, revealProgress = 1}) => {
  const uid = useId().replace(/:/g, '');
  const frame = useCurrentFrame();

  if (view === 'latveria_dawn') {
    return (
      <g>
        <defs>
          <linearGradient id={`dawnSky-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0F172A" />
            <stop offset="55%" stopColor="#1E3A5F" />
            <stop offset="85%" stopColor="#F59E0B" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#1E293B" />
          </linearGradient>
        </defs>
        <rect width={1920} height={1080} fill={`url(#dawnSky-${uid})`} />
        <circle cx={960} cy={610} r={140} fill="rgba(253, 224, 71, 0.35)" />

        {/* Alpine Latverian Peaks */}
        <path
          d="M 0 1080 L 0 640 L 240 460 L 460 620 L 720 430 L 980 610 L 1240 450 L 1540 600 L 1780 470 L 1920 580 L 1920 1080 Z"
          fill="#162230"
          stroke={INK}
          strokeWidth={5}
        />
        {/* Stone Castle Balcony Railing */}
        <rect x={0} y={770} width={1920} height={310} fill="#1E293B" stroke={INK} strokeWidth={5} />
        <rect x={0} y={740} width={1920} height={34} fill="#334155" stroke={INK} strokeWidth={5} />
        {Array.from({length: 13}).map((_, idx) => (
          <rect
            key={idx}
            x={80 + idx * 145}
            y={774}
            width={42}
            height={110}
            rx={6}
            fill="#0F172A"
            stroke="#475569"
            strokeWidth={3}
          />
        ))}
      </g>
    );
  }

  // 'mcu_blueprint'
  const p = Math.max(0, Math.min(1, revealProgress));
  const pillars = [
    {num: '01', title: 'THE INCURSION TRAP', sub: 'CONVERGENCE COLLAPSE', x: 360, accent: '#EF4444'},
    {num: '02', title: 'THE LIVING BATTERY', sub: 'CONDUIT EXTRACTION', x: 960, accent: '#10B981'},
    {num: '03', title: 'GOD EMPEROR DOOM', sub: 'BATTLEWORLD REMAKE', x: 1560, accent: '#FACC15'},
  ];

  return (
    <g>
      <rect width={1920} height={1080} fill="#090E16" />
      <rect x={0} y={840} width={1920} height={240} fill="#0F172A" stroke="#1E293B" strokeWidth={4} />
      {pillars.map((pl, idx) => {
        const localT = interpolate(p, [idx * 0.18, Math.min(1, 0.45 + idx * 0.22)], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
        const slideY = (1 - localT) * 260;
        const glow = 0.65 + Math.sin(frame * 0.12 + idx) * 0.25;
        return (
          <g key={pl.num} transform={`translate(${pl.x}, ${540 + slideY})`} opacity={localT}>
            <rect x={-210} y={-250} width={420} height={540} rx={16} fill="#111827" stroke={pl.accent} strokeWidth={4} />
            <rect x={-210} y={-250} width={420} height={14} rx={4} fill={pl.accent} opacity={glow} />
            <text
              x={0}
              y={-145}
              textAnchor="middle"
              fontFamily="JetBrains Mono, Consolas, monospace"
              fontSize={52}
              fontWeight={900}
              fill={pl.accent}
            >
              {pl.num}
            </text>
            <text
              x={0}
              y={-40}
              textAnchor="middle"
              fontFamily="Inter, sans-serif"
              fontSize={30}
              fontWeight={900}
              fill="#F8FAFC"
            >
              {pl.title}
            </text>
            <text
              x={0}
              y={10}
              textAnchor="middle"
              fontFamily="JetBrains Mono, Consolas, monospace"
              fontSize={16}
              fontWeight={700}
              letterSpacing="0.14em"
              fill="#94A3B8"
            >
              {pl.sub}
            </text>
          </g>
        );
      })}
    </g>
  );
};
